from PIL import Image

# Open the RGB image
rgb_image = Image.open("../assets/images/rgb_image.jpg")

# Convert the RGB image to grayscale (LGray format)
# This grayscale image will represent depth information for the shader
lgray_image = rgb_image.convert("L")

# Save the resulting grayscale image for use in the bas-relief shader
lgray_image.save("../assets/images/lgray_image.jpg")
