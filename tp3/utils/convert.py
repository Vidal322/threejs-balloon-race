from PIL import Image
rgb_image = Image.open("./rgb_image.jpg")
lgray_image = rgb_image.convert("L")  # Convert to greyscale
lgray_image.save("./lgray_image.jpg")
