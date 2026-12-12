"""Run from the Blender text editor after changing object keyframes, or:
blender -b Kurosaki-Fracture.blend -P export_projection.py
"""
from pathlib import Path
import json
import bpy
from bpy_extras.object_utils import world_to_camera_view

scene = bpy.context.scene
assert bpy.data.filepath, 'Save the .blend first'
out = Path(bpy.data.filepath).resolve().parent
items = [(o, {"blur": o['web_focus'], "glint": o['web_glint'], "frames": []})
         for o in scene.objects if 'web_alpha' in o and not o.hide_render]
assert items, 'Missing obsidian shards'
original = scene.frame_current
try:
    for f in range(43):
        scene.frame_set(f)
        for ob, record in items:
            assert len(ob.data.vertices) == 5, 'Each shard needs 5 vertices'
            frame = []
            for vert in ob.data.vertices:
                v = world_to_camera_view(scene, scene.camera, ob.matrix_world @ vert.co)
                frame.extend((round(1920*v.x,1),round(1080*(1-v.y),1)))
            record['frames'].append([*frame, round(ob['web_alpha'][f], 2)])
    items.sort(key=lambda item: item[0].location.z)
finally:
    scene.frame_set(original)
data = {"duration": 2.8, "fps": 15, "shards": [item[1] for item in items]}
(out / "shards.json").write_text(json.dumps(data, separators=(',',':')), encoding='utf-8')
print("Baked", len(items), "crystals at 15 fps into", out / "shards.json")
