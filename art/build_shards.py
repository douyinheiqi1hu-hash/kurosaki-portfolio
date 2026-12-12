"""Kurosaki / fracture pass. Blender 4.5, run with blender -b -P build_shards.py.

The web pass bakes the five projected vertices of each crystal. The editable
scene contains real perspective, depth of field, materials, curves and lights.
"""
import math
from pathlib import Path
import random

import bpy
from mathutils import Matrix, Vector

out = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = "KUROSAKI • Refraction"
scene.render.resolution_x = W = 1920
scene.render.resolution_y = H = 1080
scene.render.resolution_percentage = 100
scene.render.fps = FPS = 15
scene.frame_start = 0
scene.frame_end = END = 42
scene.render.film_transparent = True
scene.render.engine = 'CYCLES'
scene.cycles.samples = 8
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.view_settings.view_transform = 'Standard'
scene.world = bpy.data.worlds.new("Night")
scene.world.color = (.015, .019, .026)
bpy.context.preferences.filepaths.save_version = 0
camera = bpy.data.cameras.new("42 mm / 36 mm")
camera.lens = 42
camera.sensor_width = 36
camera.dof.use_dof = True
camera.dof.focus_distance = 11.2
camera.dof.aperture_fstop = .65
cam = bpy.data.objects.new("01 / Optical centre", camera)
scene.collection.objects.link(cam)
scene.camera = cam
for f, z in [(0, 11.35), (3, 11.78), (9, 12.12), (25, 12), (42, 11.94)]:
    cam.location = (0, 0, z)
    cam.keyframe_insert(data_path="location", frame=f)


def finish(name, colour, strength=0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*colour, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs['Base Color'].default_value = (*colour, 1)
    shader.inputs['Roughness'].default_value = .26
    shader.inputs['Metallic'].default_value = .64
    shader.inputs['Emission Color'].default_value = (*colour, 1)
    shader.inputs['Emission Strength'].default_value = strength
    return mat


palette = [
    finish("Iron / rim", (.055, .045, .041), .56),
    finish("Obsidian / core", (.006, .009, .014), .5),
    finish("Cinder / umbra", (.062, .016, .008), .5),
    finish("Amber / glint", (.92, .114, .004), 1.15),
]
for name, pos, colour, power in [
    ("Key / amber", (5, 3, 6), (1, .21, .038), 870),
    ("Fill / slate", (-5, -1, 8), (.69, .81, 1), 560),
]:
    lamp = bpy.data.lights.new(name, 'AREA')
    lamp.energy, lamp.color, lamp.size = power, colour, 4
    obj = bpy.data.objects.new(name, lamp)
    obj.location = pos
    obj.rotation_euler = (-Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    scene.collection.objects.link(obj)

# End-frame screen blocking: x, y, length, breadth, angle, world depth, glow.
# Counterpoint to the brush diagonal. Face, the hand gesture and copy stay clear.
marks = [
    (779,460,37,8, -21,-1.8,False),
    (901,377,63,14,-39,-.3,True),
    (995,125,25,9,-60,-2.9,False),
    (824,657,44,13,-29,-1.2,False),
    (888,791,88,20,-58,1.1,True),
    (651,869,42,10,-26,-1.4,True),
    (705,995,196,47,-42,5.3,True),
    (1789,93,79,21,-27,1.3,False),
    (1718,236,35,10,-57,-1.8,True),
    (1867,303,173,41,-40,5.9,False),
    (1720,445,58,12,-41,1.2,True),
    (1805,538,27,10,-27,-2.4,False),
    (1872,791,115,31,-48,4.6,True),
    (1622,914,42,9,-43,1.9,False),
    (1498,1035,103,21,-61,2.9,True),
    (1162,930,41,10,-51,1.4,True),
    (1104,677,24,6,-42,-1.5,False),
]
shards = bpy.data.collections.new("02 / Broken obsidian")
scene.collection.children.link(shards)
rng = random.Random(1412)
u = rng.uniform


def pt(x, y, z):
    pixel = (12 - z) * camera.sensor_width / (W * camera.lens)
    return Vector(((x-W/2)*pixel, (H/2-y)*pixel, z))


for i, (x, y, span, breadth, angle, z, glint) in enumerate(marks):
    s = (12 - z) * camera.sensor_width / (W * camera.lens)
    tip, tail = .58 * span, -.42 * span
    coords = [
        (tip, 0, 0), (u(-.35, -.14)*span, -.58*breadth, 0),
        (tail, -.2*breadth, 0), (u(-.28, -.02)*span, .42*breadth, 0),
        (u(-.22, .15)*span, u(.025, .14)*breadth, .205*breadth),
    ]
    mesh = bpy.data.meshes.new(f"Flake {i+1:02d}")
    mesh.from_pydata([Vector(p)*s for p in coords], [],
                     [(j, 4, (j+1)%4) for j in range(4)] + [(0, 1, 2, 3)])
    for mat in palette:
        mesh.materials.append(mat)
    for face, index in zip(mesh.polygons, [0, 2, 1, 3 if glint else 2, 1]):
        face.material_index = index
    mesh.update()
    ob = bpy.data.objects.new(f"Flake {i+1:02d}", mesh)
    shards.objects.link(ob)
    ob.rotation_mode = 'QUATERNION'
    target = pt(x, y, z)
    source = pt(1255+(x-1255)*.4, 445+(y-445)*.4, -.8)
    delay = u(.015, .23)
    travel = u(4.2, 5.95)
    roll, pitch, turn = u(-.92,.84), u(-.48,.48), u(-.69,.72)
    twist = u(-.73,.73)
    alpha = []
    previous = None
    for f in range(END+1):
        t = max(0, (f/FPS-delay) / (2.8-delay))
        k = 1 - math.exp(-travel*t)
        p = source.lerp(target, k*.85 + .15*t)
        p.y += (.16 + .06*z) * 4*t*(1-t)
        ob.location = p
        # Face the camera ray before banking so slivers at the extremes
        # have the same weight as those near the principal point.
        n = (Vector((0,0,12))-p).normalized()
        v = n.cross(Vector((1,0,0))).normalized()
        basis = Matrix((v.cross(n),v,n)).transposed()
        q = (basis @ Matrix.Rotation(-math.radians(angle) + turn*(1-k) + .21*twist*(1-t), 3, 'Z')
             @ Matrix.Rotation(pitch*math.cos(t*3), 3, 'Y')
             @ Matrix.Rotation(roll*(1-k) + twist*math.sin(2.75*t), 3, 'X')).to_quaternion()
        if previous:
            q.make_compatible(previous)
        previous = q
        ob.rotation_quaternion = q
        opacity = min(1, max(0, (t-.10)*7.5))
        opacity = opacity*opacity*(3-2*opacity)
        ob.scale = (max(.0001, min(1, t*5)),)*3
        for prop in ('location', 'rotation_quaternion', 'scale'):
            ob.keyframe_insert(data_path=prop, frame=f)
        alpha.append(round(opacity * (.94 - .32*t - .24*(not glint)), 2))
    ob['web_alpha'] = alpha
    ob['web_focus'] = round(max(0, z-2.1)*1.17, 1)
    ob['web_glint'] = int(glint)

scene.frame_set(25)
for area in bpy.context.screen.areas:
    if area.type == 'VIEW_3D':
        area.spaces.active.region_3d.view_perspective = 'CAMERA'
        area.spaces.active.shading.color_type = 'MATERIAL'
        area.spaces.active.overlay.show_overlays = False
for label, f in [("Flare",0),("Break",6),("Hang",19),("Settle",42)]:
    scene.timeline_markers.new(label, frame=f)
exporter = bpy.data.texts.load(str(out / "export_projection.py"))
exporter.filepath = ""
bpy.ops.wm.save_as_mainfile(filepath=str(out/"Kurosaki-Fracture.blend"),compress=True)
exec(compile(exporter.as_string(), exporter.name, "exec"), {})
