# CS5494 · Maintenance · 维护说明

Use public files for routine edits. Each approved PDF must match its reviewed digest. Stage outside the repository. Recheck rights and redaction before using unpublished inputs.

日常更新从公开文件构建。允许发布的 PDF 必须匹配已审核的摘要。输出目录放在仓库之外。从源教材重新生成前复核授权与脱敏。

[Allowed PDFs](../materials.json) · [SHA-256](../scripts/material-digests.json)

```sh
python3 -B scripts/unify_ui.py
python3 -B scripts/stage_site.py ../preview-cs5494
python3 -B scripts/check_site.py ../preview-cs5494
```

Run from the repository root using the existing project environment. 从仓库根目录使用已有构建环境执行。

[Shared templates and validation · 共享模板与验证](https://github.com/yqia03/CityUHK-MScAI-Coursework/tree/main/platform) · [Course home · 课程主页](../)
