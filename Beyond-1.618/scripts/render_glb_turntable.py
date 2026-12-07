#!/usr/bin/env python3
"""Render a lightweight orbit sequence used when WebGL is unavailable."""

import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def look_at(obj, target):
    obj.rotation_euler = ((target - obj.location).to_track_quat("-Z", "Y")).to_euler()


args = sys.argv[sys.argv.index("--") + 1 :]
source = Path(args[0]).resolve()
output_dir = Path(args[1]).resolve()
frame_count = int(args[2]) if len(args) > 2 else 16

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(source))
meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
points = [obj.matrix_world @ Vector(corner) for obj in meshes for corner in obj.bound_box]
low = Vector(tuple(min(point[i] for point in points) for i in range(3)))
high = Vector(tuple(max(point[i] for point in points) for i in range(3)))
centre = (low + high) * 0.5
size = high - low
radius = max(size.x, size.y) * 1.72

bpy.ops.object.camera_add()
camera = bpy.context.object
camera.data.lens = 58
bpy.context.scene.camera = camera

for location, energy, area in (
    ((centre.x - size.x, centre.y - size.y, centre.z + size.z * 2.1), 2400, 11),
    ((centre.x + size.x, centre.y + size.y, centre.z + size.z * 1.3), 1500, 10),
):
    bpy.ops.object.light_add(type="AREA", location=location)
    light = bpy.context.object
    light.data.energy = energy
    light.data.size = area
    look_at(light, centre)

bpy.ops.mesh.primitive_plane_add(
    size=max(size.x, size.y) * 3.4,
    location=(centre.x, centre.y, low.z - 0.025),
)
ground = bpy.context.object
ground_material = bpy.data.materials.new("Turntable ground")
ground_material.diffuse_color = (0.95, 0.95, 0.94, 1)
ground_material.use_nodes = True
ground_material.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.82
ground.data.materials.append(ground_material)

scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE_NEXT"
scene.eevee.taa_render_samples = 1
scene.eevee.taa_samples = 1
scene.render.resolution_x = 720
scene.render.resolution_y = 480
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "WEBP"
scene.render.image_settings.color_mode = "RGB"
scene.render.image_settings.quality = 84
scene.render.film_transparent = False
scene.render.image_settings.color_mode = "RGB"
scene.render.image_settings.color_depth = "8"
scene.render.resolution_percentage = 100
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = 0.2
scene.world.use_nodes = True
scene.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.975, 0.98, 0.985, 1)
scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.55
output_dir.mkdir(parents=True, exist_ok=True)

target = centre + Vector((0, 0, size.z * 0.02))
for index in range(frame_count):
    angle = -0.65 + (index / frame_count) * math.tau
    camera.location = (
        centre.x + math.sin(angle) * radius,
        centre.y - math.cos(angle) * radius,
        centre.z + size.z * 0.68,
    )
    look_at(camera, target)
    scene.render.filepath = str(output_dir / f"frame-{index:02d}.webp")
    bpy.ops.render.render(write_still=True)

