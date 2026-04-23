import os
import requests

GEOSERVER_URL = "http://localhost:8080/geoserver"
USERNAME = "admin"
PASSWORD = "geoserver"

WORKSPACE = "spei"
RASTER_FOLDER = r"D:\SEM_2\Agri_project\spei"

def upload_raster(file_path):
    file_name = os.path.basename(file_path)
    layer_name = os.path.splitext(file_name)[0]

    print(f"Uploading: {layer_name}")

    url = f"{GEOSERVER_URL}/rest/workspaces/{WORKSPACE}/coveragestores/{layer_name}/file.geotiff"

    headers = {"Content-type": "image/tiff"}

    with open(file_path, 'rb') as f:
        response = requests.put(
            url,
            data=f,
            headers=headers,
            auth=(USERNAME, PASSWORD)
        )

    if response.status_code in [200, 201]:
        print(f"✅ Success: {layer_name}")
    else:
        print(f"❌ Error: {layer_name}")
        print(response.text)

# Loop through all tif files
for file in os.listdir(RASTER_FOLDER):
    if file.lower().endswith(".tif"):
        upload_raster(os.path.join(RASTER_FOLDER, file))

print("🎉 Done uploading all rasters!")
"""