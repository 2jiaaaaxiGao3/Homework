#!/usr/bin/env python3
"""Render a clean daylight preview of the fused GLB for non-WebGL clients."""

import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def look_at(obj, target):
    obj.rotation_euler = ((target - obj.location).to_track_quat("-Z", "Y")).to_euler()


args = sys.argv[sys.argv.index("--") + 1 :]
source = Path(args[0]).resolve()
output = Path(args[1]).resolve()
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(source))
meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
points = [obj.matrix_world @ Vector(corner) for obj in meshes for corner in obj.bound_box]
low = Vector(tuple(min(point[i] for point in points) for i in range(3)))
high = Vector(tuple(max(point[i] for point in points) for i in range(3)))
centre = (low + high) * 0.5
size = high - low

bpy.ops.object.camera_add(location=(centre.x + size.x * 1.28, centre.y - size.x * 1.52, centre.z + size.z * 0.92))
camera = bpy.context.object
camera.data.lens = 54
look_at(camera, centre + Vector((0, 0, size.z * 0.04)))
bpy.context.scene.camera = camera

for location, energy, radius in (
    ((centre.x - size.x, centre.y - size.y, centre.z + size.z * 2.0), 2800, 10.0),
    ((centre.x + size.x, centre.y + size.y, centre.z + size.z * 1.2), 1900, 9.0),
    ((centre.x, centre.y - size.y * 1.4, centre.z + size.z * 0.5), 1300, 8.0),
):
    bpy.ops.object.light_add(type="AREA", location=location)
    light = bpy.context.object
    light.data.energy = energy
    light.data.shape = "DISK"
    light.data.size = radius
    look_at(light, centre)

bpy.ops.mesh.primitive_plane_add(size=max(size.x, size.y) * 3.4, location=(centre.x, centre.y, low.z - 0.025))
ground = bpy.context.object
material = bpy.data.materials.new("Warm white ground")
material.diffuse_color = (0.94, 0.935, 0.92, 1.0)
material.use_nodes = True
material.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.78
ground.data.materials.append(material)

scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE_NEXT"
scene.render.resolution_x = 1400
scene.render.resolution_y = 900
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = str(output)
scene.render.film_transparent = False
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.world.use_nodes = True
scene.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.965, 0.97, 0.98, 1.0)
scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.45
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = 0.15
output.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.render.render(write_still=True)
