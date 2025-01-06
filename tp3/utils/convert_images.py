from PIL import Image
rgb_image = Image.open("../assets/images/logo.png")
lgray_image = rgb_image.convert("L")  # Convert to greyscale
lgray_image.save("../assets/images/lgray_logo.png")
