#!/usr/bin/env python3
"""Fuse sculpture GLBs into one deformed, watertight architectural body.

Run through Blender, for example:
  blender -b --factory-startup --python scripts/blender_fuse.py -- \
    --inputs dist/assets/sculpture/models-web/S-001.glb \
             dist/assets/sculpture/models-web/S-002.glb \
    --output dist/assets/generated/blender/test.glb
"""

from __future__ import annotations

import argparse
import json
import math
import os
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def emit(payload: dict) -> None:
    print("BLENDER_BRIDGE_JSON:" + json.dumps(payload, ensure_ascii=False))


def clear_scene() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for datablocks in (bpy.data.meshes, bpy.data.curves, bpy.data.materials):
        for block in list(datablocks):
            if block.users == 0:
                datablocks.remove(block)


def world_bounds(objects: list[bpy.types.Object]) -> tuple[Vector, Vector]:
    points = [obj.matrix_world @ Vector(corner) for obj in objects for corner in obj.bound_box]
    low = Vector((min(p.x for p in points), min(p.y for p in points), min(p.z for p in points)))
    high = Vector((max(p.x for p in points), max(p.y for p in points), max(p.z for p in points)))
    return low, high


def join_meshes(objects: list[bpy.types.Object], name: str) -> bpy.types.Object:
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    result = bpy.context.active_object
    result.name = name
    return result


def material_average_color(obj: bpy.types.Object) -> tuple[float, float, float, float]:
    """Read the sculpture's own material/texture colour before remeshing."""
    samples: list[tuple[float, float, float, float]] = []
    for slot in obj.material_slots:
        material = slot.material
        if not material:
            continue
        image_found = False
        if material.use_nodes and material.node_tree:
            for node in material.node_tree.nodes:
                if node.type != "TEX_IMAGE" or not node.image:
                    continue
                try:
                    pixels = node.image.pixels
                    total = len(pixels) // 4
                    stride = max(1, total // 320)
                    weighted = [0.0, 0.0, 0.0, 0.0]
                    count = 0
                    for pixel_index in range(0, total, stride):
                        base = pixel_index * 4
                        alpha = float(pixels[base + 3])
                        if alpha < 0.08:
                            continue
                        for channel in range(3):
                            weighted[channel] += float(pixels[base + channel]) * alpha
                        weighted[3] += alpha
                        count += 1
                    if count and weighted[3] > 0.001:
                        samples.append(tuple(weighted[channel] / weighted[3] for channel in range(3)) + (1.0,))
                        image_found = True
                except (RuntimeError, IndexError):
                    pass
        if not image_found:
            color = tuple(float(value) for value in material.diffuse_color)
            samples.append((color[0], color[1], color[2], 1.0))
    if not samples:
        return (0.58, 0.55, 0.50, 1.0)
    return tuple(sum(sample[channel] for sample in samples) / len(samples) for channel in range(4))


def image_average_color(path: Path) -> tuple[float, float, float, float] | None:
    """Sample the original transparent sculpture cutout, excluding white."""
    if not path.is_file():
        return None
    image = bpy.data.images.load(str(path), check_existing=False)
    try:
        pixels = image.pixels
        total = len(pixels) // 4
        stride = max(1, total // 900)
        channels = [0.0, 0.0, 0.0]
        weight_sum = 0.0
        for pixel_index in range(0, total, stride):
            base = pixel_index * 4
            rgb = tuple(float(pixels[base + channel]) for channel in range(3))
            alpha = float(pixels[base + 3])
            if alpha < 0.12 or max(rgb) > 0.97:
                continue
            saturation_weight = 0.72 + (max(rgb) - min(rgb)) * 0.55
            weight = alpha * saturation_weight
            for channel in range(3):
                channels[channel] += rgb[channel] * weight
            weight_sum += weight
        if weight_sum > 0.001:
            return tuple(channels[channel] / weight_sum for channel in range(3)) + (1.0,)
    finally:
        bpy.data.images.remove(image)
    return None


ARCHITECTURAL_LAYOUT = [
    # x, y, base-z, target-height, sx, sy, sz, rx, ry, rz
    (-10.0, -1.2, 0.5, 5.8, 2.10, 1.18, 0.58, 0.10, 0.30, -0.28),
    (-5.2, 1.7, 0.5, 6.4, 1.90, 1.22, 0.62, -0.08, -0.20, 0.18),
    (0.0, -1.5, 0.5, 7.2, 1.95, 1.30, 0.68, 0.06, 0.18, -0.08),
    (5.2, 1.4, 0.5, 6.2, 1.90, 1.18, 0.60, -0.10, -0.28, 0.24),
    (10.0, -1.0, 0.5, 5.6, 2.10, 1.12, 0.56, 0.12, 0.24, -0.22),
    (-7.6, 0.1, 1.0, 9.2, 1.02, 0.98, 0.92, 0.02, 0.10, -0.12),
    (-2.5, 0.3, 1.0, 11.2, 1.00, 0.96, 0.98, -0.03, -0.08, 0.10),
    (2.8, -0.2, 1.0, 9.8, 1.04, 0.96, 0.92, 0.04, 0.12, -0.08),
    (7.5, 0.4, 1.0, 8.8, 1.02, 0.94, 0.90, -0.02, -0.15, 0.12),
    (-6.2, 0.0, 5.5, 5.0, 2.35, 1.10, 0.44, 0.78, 0.05, 0.22),
    (0.0, 0.0, 6.6, 5.6, 2.70, 1.08, 0.42, 0.82, -0.08, -0.12),
    (6.1, 0.0, 5.3, 4.8, 2.30, 1.14, 0.42, 0.74, 0.10, -0.20),
]


def import_and_place(path: Path, index: int, count: int) -> bpy.types.Object:
    before = set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=str(path))
    imported = [obj for obj in bpy.context.scene.objects if obj not in before and obj.type == "MESH"]
    if not imported:
        raise RuntimeError(f"No mesh found in {path.name}")

    obj = join_meshes(imported, f"SOURCE_{index + 1:02d}_{path.stem}")
    low, high = world_bounds([obj])
    size = high - low
    layout = ARCHITECTURAL_LAYOUT[index % len(ARCHITECTURAL_LAYOUT)]
    target_height = layout[3]
    scale = target_height / max(size.z, 0.001)
    obj.scale = (scale * layout[4], scale * layout[5], scale * layout[6])
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    obj.rotation_euler = (layout[7], layout[8], layout[9])
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    low, high = world_bounds([obj])
    centre = (low + high) * 0.5
    # The first five pieces form a broad inhabited base, the next four become
    # vertical towers, and the last three span across them as fused canopies.
    # This reproduces the horizontal/vertical silhouette of the analytical
    # architecture instead of making one isolated upright sculpture.
    obj.location.x += layout[0] - centre.x
    obj.location.y += layout[1] - centre.y
    obj.location.z += layout[2] - low.z
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return obj


def deform_mesh(obj: bpy.types.Object, twist: float, bend: float) -> None:
    low, high = world_bounds([obj])
    height = max(high.z - low.z, 0.001)
    for vertex in obj.data.vertices:
        x, y, z = vertex.co
        t = max(0.0, min(1.0, (z - low.z) / height))
        angle = (t ** 1.15) * twist * math.pi * 1.25
        c, s = math.cos(angle), math.sin(angle)
        nx, ny = x * c - y * s, x * s + y * c
        envelope = math.sin(t * math.pi)
        # Domain warping deliberately destroys literal faces, limbs and plinths
        # while retaining each sculpture's coarse mass and directional energy.
        wave_x = math.sin(ny * 0.34 + z * 0.18) * height * (0.035 + bend * 0.04)
        wave_y = math.sin(nx * 0.29 - z * 0.21) * height * (0.028 + twist * 0.035)
        vertex.co.x = nx + bend * envelope * height * 0.16 + wave_x
        vertex.co.y = ny + math.sin(t * math.pi * 2.0) * bend * height * 0.055 + wave_y
        vertex.co.z = z + math.sin(nx * 0.22 + t * math.pi) * envelope * height * 0.026
    obj.data.update()


def add_architectural_datums() -> list[bpy.types.Object]:
    additions: list[bpy.types.Object] = []
    # No rectangular slabs: an overlapping field of ellipsoids creates a
    # continuous ground, chambers and towers with no readable human figure.
    blobs = (
        ((-10.5, -0.6, 1.55), (4.2, 4.0, 1.7)),
        ((-6.5, 0.7, 2.25), (4.1, 4.3, 2.25)),
        ((-2.3, -0.7, 2.55), (4.3, 4.1, 2.55)),
        ((2.1, 0.6, 2.7), (4.4, 4.0, 2.7)),
        ((6.3, -0.5, 2.35), (4.1, 4.1, 2.35)),
        ((10.4, 0.5, 1.65), (4.0, 3.8, 1.75)),
        ((-8.0, 0.1, 5.0), (2.55, 2.8, 3.3)),
        ((-3.2, -0.1, 6.15), (2.85, 3.0, 4.1)),
        ((2.7, 0.2, 5.7), (2.75, 2.9, 3.7)),
        ((7.7, -0.1, 4.7), (2.55, 2.7, 3.15)),
        ((0.0, 0.0, 7.4), (8.1, 2.5, 1.65)),
    )
    for location, scale in blobs:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.0, location=location)
        blob = bpy.context.object
        blob.scale = scale
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        additions.append(blob)

    # Sinuous tubes replace the old stacked floors.  They act as inhabitable
    # bridges/ribs after remeshing, but visually remain one eroded shell.
    paths = (
        [(-12.0, -1.4, 3.4), (-8.0, 0.3, 5.2), (-3.5, -0.4, 6.8), (1.0, 0.5, 6.1), (6.0, -0.2, 7.0), (11.8, 1.0, 4.2)],
        [(-10.5, 2.0, 2.6), (-6.0, 1.4, 4.6), (-1.5, 1.8, 4.0), (3.5, 1.2, 5.0), (9.8, 1.8, 3.2)],
        [(-9.0, -2.0, 2.4), (-5.0, -1.5, 3.7), (-0.5, -1.9, 4.5), (4.5, -1.4, 3.8), (9.5, -1.8, 2.8)],
    )
    for points in paths:
        curve_data = bpy.data.curves.new("Fusion rib", type="CURVE")
        curve_data.dimensions = "3D"
        curve_data.resolution_u = 3
        curve_data.bevel_depth = 0.72
        curve_data.bevel_resolution = 3
        spline = curve_data.splines.new("BEZIER")
        spline.bezier_points.add(len(points) - 1)
        for point, coordinates in zip(spline.bezier_points, points):
            point.co = coordinates
            point.handle_left_type = "AUTO"
            point.handle_right_type = "AUTO"
        curve_object = bpy.data.objects.new("FUSION_RIB", curve_data)
        bpy.context.collection.objects.link(curve_object)
        bpy.context.view_layer.objects.active = curve_object
        curve_object.select_set(True)
        bpy.ops.object.convert(target="MESH")
        additions.append(bpy.context.object)
    return additions


def voxel_fuse(obj: bpy.types.Object, voxel_size: float) -> bpy.types.Object:
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    obj.data.remesh_voxel_size = voxel_size
    obj.data.remesh_voxel_adaptivity = 0.02
    bpy.ops.object.voxel_remesh()
    obj.name = "FUSED_SCULPTURE_ARCHITECTURE"
    for poly in obj.data.polygons:
        poly.use_smooth = True
    low, _ = world_bounds([obj])
    for vertex in obj.data.vertices:
        vertex.co.z -= low.z
        if vertex.co.z < voxel_size * 1.5:
            vertex.co.z = 0.0
    obj.data.update()
    return obj


def carve_architectural_voids(obj: bpy.types.Object) -> None:
    cutters: list[bpy.types.Object] = []
    # Three transverse tunnel cuts and a higher oculus make the fused body
    # spatial and inhabitable, rather than a solid sculptural lump.
    for x, z, radius in ((-4.9, 2.7, 1.7), (0.0, 2.9, 2.15), (4.9, 2.6, 1.65), (0.8, 7.2, 1.35)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=radius, depth=16.0, location=(x, 0, z), rotation=(math.pi / 2, 0, 0))
        cutters.append(bpy.context.object)
    for cutter in cutters:
        modifier = obj.modifiers.new(name="Architectural void", type="BOOLEAN")
        modifier.operation = "DIFFERENCE"
        modifier.solver = "EXACT"
        modifier.object = cutter
        bpy.context.view_layer.objects.active = obj
        try:
            bpy.ops.object.modifier_apply(modifier=modifier.name)
        except RuntimeError:
            obj.modifiers.remove(modifier)
        bpy.data.objects.remove(cutter, do_unlink=True)


def final_surface_pass(obj: bpy.types.Object, voxel_size: float) -> None:
    """Soften the already fused skin after carving the architectural voids."""
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    modifier = obj.modifiers.new(name="Continuous fusion smoothing", type="SMOOTH")
    modifier.factor = 0.32
    modifier.iterations = 3
    bpy.ops.object.modifier_apply(modifier=modifier.name)
    low, _ = world_bounds([obj])
    for vertex in obj.data.vertices:
        vertex.co.z -= low.z
        if vertex.co.z < voxel_size * 1.8:
            vertex.co.z = 0.0
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    obj.data.update()


def parse_hex_color(value: str) -> tuple[float, float, float, float]:
    value = value.strip().lstrip("#")
    if len(value) != 6:
        raise ValueError(f"Invalid palette color: {value}")
    return tuple(int(value[index:index + 2], 16) / 255.0 for index in (0, 2, 4)) + (1.0,)


def finish_material(
    obj: bpy.types.Object,
    source_samples: list[tuple[Vector, tuple[float, float, float, float]]],
    palette_values: list[str],
) -> None:
    fallback = [parse_hex_color(value) for value in palette_values]
    palette = [color for _, color in source_samples] or fallback
    color_layer = obj.data.color_attributes.new(name="FusionColor", type="BYTE_COLOR", domain="CORNER")
    for polygon in obj.data.polygons:
        for loop_index in polygon.loop_indices:
            point = obj.data.vertices[obj.data.loops[loop_index].vertex_index].co
            if source_samples:
                nearest = sorted(source_samples, key=lambda sample: (point - sample[0]).length_squared)[:3]
                weights = []
                for centre, color in nearest:
                    distance_squared = max(0.7, (point - centre).length_squared)
                    weights.append((1.0 / (distance_squared * distance_squared), color))
                total = sum(weight for weight, _ in weights)
                inherited = tuple(sum(weight * color[channel] for weight, color in weights) / total for channel in range(4))
            else:
                inherited = palette[int(abs(point.x * 0.31 + point.z * 0.23)) % len(palette)]
            # Only a small luminance ripple is added; hue always comes from the
            # source sculptures, never from an invented project palette.
            light = 0.91 + 0.09 * math.sin(point.x * 0.31 + point.y * 0.22 + point.z * 0.47)
            color_layer.data[loop_index].color = tuple(max(0.0, min(1.0, inherited[channel] * light)) for channel in range(3)) + (1.0,)

    material = bpy.data.materials.new("Artwork chromatic fusion")
    material.use_nodes = True
    nodes = material.node_tree.nodes
    for node in list(nodes):
        nodes.remove(node)
    output = nodes.new("ShaderNodeOutputMaterial")
    shader = nodes.new("ShaderNodeBsdfPrincipled")
    vertex_color = nodes.new("ShaderNodeVertexColor")
    vertex_color.layer_name = color_layer.name
    shader.inputs["Roughness"].default_value = 0.52
    shader.inputs["Metallic"].default_value = 0.03
    material.node_tree.links.new(vertex_color.outputs["Color"], shader.inputs["Base Color"])
    material.node_tree.links.new(shader.outputs["BSDF"], output.inputs["Surface"])
    obj.data.materials.clear()
    obj.data.materials.append(material)


def export_glb(obj: bpy.types.Object, output: Path) -> None:
    output.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.export_scene.gltf(
        filepath=str(output),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_materials="EXPORT",
    )


def parse_args() -> argparse.Namespace:
    raw = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--health", action="store_true")
    parser.add_argument("--inputs", nargs="+")
    parser.add_argument("--output")
    parser.add_argument("--twist", type=float, default=0.58)
    parser.add_argument("--bend", type=float, default=0.42)
    parser.add_argument("--voxel-size", type=float, default=0.20)
    parser.add_argument("--palette", nargs="+", default=["#f0d7bf", "#d88968", "#e3bb57", "#6d9caa", "#52689b", "#df88a7"])
    return parser.parse_args(raw)


def main() -> None:
    args = parse_args()
    if args.health:
        emit({"ok": True, "engine": "Blender", "version": bpy.app.version_string, "mode": "headless"})
        return
    if not args.inputs or not args.output:
        raise SystemExit("--inputs and --output are required")

    inputs = [Path(item).resolve() for item in args.inputs]
    missing = [str(path) for path in inputs if not path.is_file()]
    if missing:
        raise FileNotFoundError("Missing input models: " + ", ".join(missing))

    clear_scene()
    sources = [import_and_place(path, index, len(inputs)) for index, path in enumerate(inputs)]
    source_samples = []
    project_root = Path(__file__).resolve().parents[1]
    for source, source_path in zip(sources, inputs):
        low, high = world_bounds([source])
        cutout = project_root / "dist" / "assets" / "sculpture" / "corpus-cutout" / f"{source_path.stem}.png"
        source_color = image_average_color(cutout) or material_average_color(source)
        source_samples.append(((low + high) * 0.5, source_color))
    fused_source = join_meshes(sources, "SCULPTURE_SOURCES")
    deform_mesh(fused_source, max(0.0, min(1.0, args.twist)), max(0.0, min(1.0, args.bend)))
    combined = join_meshes([fused_source, *add_architectural_datums()], "VOLUME_INPUT")
    fused = voxel_fuse(combined, max(0.045, min(0.3, args.voxel_size)))
    # The negative space now comes from the spacing between warped lobes and
    # ribs.  Boolean cutters were removed because they could isolate a small
    # fragment instead of preserving the full horizontal architectural field.
    final_surface_pass(fused, max(0.045, min(0.3, args.voxel_size)))
    finish_material(fused, source_samples, args.palette)
    output = Path(args.output).resolve()
    export_glb(fused, output)
    emit(
        {
            "ok": True,
            "engine": "Blender",
            "version": bpy.app.version_string,
            "output": str(output),
            "sources": [path.stem for path in inputs],
            "vertices": len(fused.data.vertices),
            "polygons": len(fused.data.polygons),
            "sourceColors": [[round(channel, 3) for channel in color[:3]] for _, color in source_samples],
            "bytes": os.path.getsize(output),
        }
    )


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        emit({"ok": False, "error": f"{type(error).__name__}: {error}"})
        raise
