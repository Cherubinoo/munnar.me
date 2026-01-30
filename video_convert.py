import cv2
import os


video_path = "final.mp4"   
output_dir = "output_frames"       
target_fps = 24


os.makedirs(output_dir, exist_ok=True)

cap = cv2.VideoCapture(video_path)

original_fps = cap.get(cv2.CAP_PROP_FPS)
frame_interval = max(1, round(original_fps / target_fps))

frame_count = 0
saved_count = 1  

while True:
    ret, frame = cap.read()
    if not ret:
        break

    if frame_count % frame_interval == 0:
        frame_path = os.path.join(output_dir, f"{saved_count}.png")
        cv2.imwrite(frame_path, frame)
        saved_count += 1

    frame_count += 1

cap.release()

print(f"completed {saved_count - 1} at {target_fps} FPS.")
