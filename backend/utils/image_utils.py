import base64


def encode_image(image_path):
    """
    Convert an image into Base64 format.
    """

    with open(image_path, "rb") as image_file:
        return base64.b64encode(image_file.read()).decode("utf-8")