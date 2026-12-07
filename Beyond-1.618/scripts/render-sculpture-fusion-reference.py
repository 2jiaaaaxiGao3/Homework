#!/usr/bin/env python3
"""Build multi-view architectural references from existing sculpture GLBs.

The output is deliberately an intermediate morphology study: recognizable
folds, cavities and masses survive, while repeated fragments, bridges and
architectural voids turn the sculpture into an inhabitable field. Meshy then
uses the three consistent views to reconstruct the final continuous asset.
"""

from __future__ import annotations

import argparse
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def args() -> argparse.Namespace:
    raw = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--inputs", nargs="+", required=True)
    parser.add_argument("--output-dir", required=True)
    parser.add_argument("--work", type=int, required=True)
    parser.add_argument("--view-count", type=int, default=3)
    return parser.parse_args(raw)


def clear() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)


def bounds(objects: list[bpy.types.Object]) -> tuple[Vector, Vector]:
    points = [obj.matrix_world @ Vector(corner) for obj in objects for corner in obj.bound_box]
    return (
        Vector(tuple(min(point[i] for point in points) for i in range(3))),
        Vector(tuple(max(point[i] for point in points) for i in range(3))),
    )


def join(objects: list[bpy.types.Object], name: str) -> bpy.types.Object:
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    result = bpy.context.object
    result.name = name
    return result


def import_model(path: Path, name: str) -> bpy.types.Object:
    before = set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=str(path))
    meshes = [obj for obj in bpy.context.scene.objects if obj not in before and obj.type == "MESH"]
    if not meshes:
        raise RuntimeError(f"No mesh found in {path}")
    return join(meshes, name)


def normalize(obj: bpy.types.Object, height: float) -> None:
    low, high = bounds([obj])
    scale = height / max(0.001, high.z - low.z)
    # Preserve any unit-conversion scale carried by the imported glTF node.
    # Replacing it outright can enlarge millimetre-based scans by 100–1000×.
    obj.scale = tuple(component * scale for component in obj.scale)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    low, high = bounds([obj])
    centre = (low + high) * 0.5
    obj.location = (-centre.x, -centre.y, -low.z)
    bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)


def warp(obj: bpy.types.Object, phase: float, strength: float) -> None:
    low, high = bounds([obj])
    height = max(0.001, high.z - low.z)
    for vertex in obj.data.vertices:
        x, y, z = vertex.co
        t = max(0.0, min(1.0, (z - low.z) / height))
        angle = (t - 0.18) * strength * 0.72
        c, s = math.cos(angle), math.sin(angle)
        vertex.co.x = x * c - y * s + math.sin(t * math.pi + phase) * height * strength * 0.055
        vertex.co.y = x * s + y * c + math.sin(z * 0.21 + phase) * height * 0.018
        vertex.co.z = z + math.sin(x * 0.24 + phase) * math.sin(t * math.pi) * height * 0.025
    obj.data.update()


def place_copy(source: bpy.types.Object, name: str, location, rotation, scale) -> bpy.types.Object:
    copy = source.copy()
    copy.data = source.data.copy()
    copy.name = name
    bpy.context.collection.objects.link(copy)
    copy.location = location
    copy.rotation_euler = rotation
    copy.scale = scale
    bpy.context.view_layer.objects.active = copy
    copy.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return copy


def curve_bridge(points, radius: float) -> bpy.types.Object:
    curve = bpy.data.curves.new("Inherited bridge", type="CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 3
    curve.bevel_depth = radius
    curve.bevel_resolution = 3
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(points) - 1)
    for point, coordinates in zip(spline.bezier_points, points):
        point.co = coordinates
        point.handle_left_type = "AUTO"
        point.handle_right_type = "AUTO"
    obj = bpy.data.objects.new("SCULPTURE_BRIDGE", curve)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    return bpy.context.object


def source_color(obj: bpy.types.Object, fallback) -> tuple[float, float, float, float]:
    colors = []
    for slot in obj.material_slots:
        if slot.material:
            colors.append(tuple(float(v) for v in slot.material.diffuse_color))
    if not colors:
        return fallback
    return tuple(sum(color[i] for color in colors) / len(colors) for i in range(4))


def build(inputs: list[Path], work: int) -> bpy.types.Object:
    palette = [
        (0.84, 0.73, 0.62, 1.0),
        (0.74, 0.78, 0.74, 1.0),
        (0.72, 0.66, 0.61, 1.0),
    ]
    imported = []
    inherited = []
    for index, path in enumerate(inputs):
        obj = import_model(path, f"SOURCE_{index + 1}")
        normalize(obj, 9.0 - index * 0.9)
        warp(obj, work * 0.47 + index, 0.34 + 0.05 * ((work + index) % 4))
        inherited.append(source_color(obj, palette[index % len(palette)]))
        imported.append(obj)

    # The dominant sculpture remains legible in the central towers. Secondary
    # sculptures are stretched into wings, buttresses and low inhabited masses.
    transforms = [
        ((-6.8, 0.2, 0.0), (0.02, 0.18, -0.18), (0.82, 0.72, 1.30)),
        ((0.0, -0.4, 0.0), (-0.04, -0.08, 0.08), (0.92, 0.78, 1.62)),
        ((6.7, 0.4, 0.0), (0.06, -0.22, 0.20), (0.80, 0.72, 1.24)),
    ]
    pieces = []
    for index, transform in enumerate(transforms):
        pieces.append(place_copy(imported[index % len(imported)], f"TOWER_{index}", *transform))
    pieces.extend(
        [
            place_copy(imported[0], "LOW_WING_L", (-8.0, -0.2, 1.1), (0.16, math.pi / 2.15, -0.22), (1.18, 0.72, 0.62)),
            place_copy(imported[1 % len(imported)], "LOW_WING_C", (0.0, 0.4, 0.9), (-0.12, math.pi / 2.05, 0.12), (1.34, 0.76, 0.60)),
            place_copy(imported[2 % len(imported)], "LOW_WING_R", (8.0, -0.1, 1.0), (0.12, math.pi / 2.2, 0.24), (1.18, 0.72, 0.60)),
        ]
    )
    for source in imported:
        bpy.data.objects.remove(source, do_unlink=True)

    offset = (work % 5 - 2) * 0.35
    pieces.extend(
        [
            curve_bridge([(-11, 0, 2.2), (-6, -1.3, 5.0 + offset), (0, 0.4, 4.0), (6, -1.0, 5.4 - offset), (11, 0.2, 2.4)], 0.62),
            curve_bridge([(-8, 1.1, 3.0), (-3, 1.6, 6.2), (2, 1.2, 5.5), (8, 1.4, 3.2)], 0.46),
        ]
    )

    # A few ellipsoids close gaps without erasing the inherited sculpture.
    for index, location in enumerate(((-7, 0, 1.4), (0, 0, 1.7), (7, 0, 1.4))):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.0, location=location)
        blob = bpy.context.object
        blob.scale = (3.25, 2.35, 1.15 + (index == 1) * 0.45)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        pieces.append(blob)

    fused = join(pieces, "SCULPTURE_INHERITANCE_FIELD")
    fused.data.remesh_voxel_size = 0.11
    fused.data.remesh_voxel_adaptivity = 0.015
    bpy.context.view_layer.objects.active = fused
    bpy.ops.object.voxel_remesh()

    # The gaps between the inherited fragments remain as the architectural
    # openings. Avoid destructive booleans here: historical scans are often
    # non-manifold, and a difference operation can discard the main shell.

    smooth = fused.modifiers.new("Surface continuity", "SMOOTH")
    smooth.factor = 0.18
    smooth.iterations = 2
    bpy.context.view_layer.objects.active = fused
    bpy.ops.object.modifier_apply(modifier=smooth.name)
    low, _ = bounds([fused])
    for vertex in fused.data.vertices:
        vertex.co.z -= low.z
        if vertex.co.z < 0.20:
            vertex.co.z = 0.0
    for polygon in fused.data.polygons:
        polygon.use_smooth = True

    material = bpy.data.materials.new("Inherited sculpture material")
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    inherited_base = tuple(sum(color[i] for color in inherited) / len(inherited) for i in range(3))
    # Historical stone scans are frequently near-white. Preserve their warm/
    # cool bias but lower luminance so the morphology remains legible to Meshy.
    maximum = max(inherited_base)
    factor = min(0.82, 0.68 / max(0.001, maximum))
    base = tuple(max(0.14, min(0.82, channel * factor)) for channel in inherited_base)
    shader.inputs["Base Color"].default_value = (*base, 1.0)
    shader.inputs["Roughness"].default_value = 0.58
    fused.data.materials.clear()
    fused.data.materials.append(material)
    for polygon in fused.data.polygons:
        polygon.material_index = 0
    return fused


def look_at(obj: bpy.types.Object, target: Vector) -> None:
    obj.rotation_euler = ((target - obj.location).to_track_quat("-Z", "Y")).to_euler()


def render_views(obj: bpy.types.Object, output_dir: Path, work: int, view_count: int) -> None:
    # Use the known architectural datum instead of mesh bounds here. Imported
    # historical scans occasionally contain a handful of distant stray points;
    # letting those drive the camera would reduce the actual building to a dot.
    centre = Vector((0.0, 0.0, 4.5))
    for location, energy, radius in (
        ((-18, -16, 24), 1800, 11),
        ((18, 12, 17), 1100, 9),
    ):
        bpy.ops.object.light_add(type="AREA", location=location)
        light = bpy.context.object
        light.data.energy = energy
        light.data.size = radius
        look_at(light, centre)

    bpy.ops.object.camera_add()
    camera = bpy.context.object
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = 22.0
    camera.data.clip_end = 200.0
    bpy.context.scene.camera = camera
    views = (
        (31, -39, 20),
        (-34, -34, 18),
        (3, 46, 18),
    )
    scene = bpy.context.scene
    # Workbench gives crisp, deterministic morphology plates in headless mode;
    # Meshy needs readable silhouettes more than photorealistic lighting here.
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.display.shading.light = "STUDIO"
    scene.display.shading.color_type = "MATERIAL"
    scene.display.shading.show_shadows = True
    scene.display.shading.show_cavity = True
    scene.display.shading.cavity_type = "WORLD"
    scene.display.shading.background_type = "WORLD"
    scene.display.shading.background_color = (0.965, 0.965, 0.955)
    scene.render.resolution_x = 1024
    scene.render.resolution_y = 768
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.film_transparent = False
    scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.965, 0.965, 0.955, 1.0)
    scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.55
    scene.view_settings.look = "AgX - Medium High Contrast"
    output_dir.mkdir(parents=True, exist_ok=True)
    for index, location in enumerate(views[: max(1, min(3, view_count))]):
        camera.location = location
        look_at(camera, centre)
        scene.render.filepath = str(output_dir / f"F-{work:02d}-view-{index + 1}.png")
        bpy.ops.render.render(write_still=True)


def main() -> None:
    options = args()
    clear()
    object_ = build([Path(item).resolve() for item in options.inputs], options.work)
    low, high = bounds([object_])
    print(f"REFERENCE_BOUNDS work={options.work} low={tuple(round(v, 3) for v in low)} high={tuple(round(v, 3) for v in high)}", flush=True)
    render_views(object_, Path(options.output_dir).resolve(), options.work, options.view_count)


if __name__ == "__main__":
    main()
