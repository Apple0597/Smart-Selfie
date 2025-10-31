import torch
from torchvision import models

print("⏳ Loading ResNet50 pretrained model...")
model = models.resnet50(pretrained=True)
model.eval()

dummy = torch.randn(1, 3, 224, 224)

torch.onnx.export(
    model,
    dummy,
    "resnet50-v1-12.onnx",
    opset_version=12,
    input_names=["input"],
    output_names=["output"],
    dynamic_axes={"input": {0: "batch"}, "output": {0: "batch"}}
)

print("✅ Exported ResNet50 ONNX as resnet50-v1-12.onnx")
