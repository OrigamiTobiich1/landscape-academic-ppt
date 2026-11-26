# 版本管理 / Releasing

持续使用同一个 Git 仓库。`main` 存放可发布内容，每个版本由 `vMAJOR.MINOR.PATCH` 标签标识。初始版本为 `v0.1.0`。在 0.x 阶段，兼容的修复递增 PATCH，新增功能或不兼容变更递增 MINOR，并在更新日志中记录迁移事项。

Keep using the same Git repository. Release-ready changes live on `main` and each release gets a `vMAJOR.MINOR.PATCH` tag. During 0.x, bump PATCH for compatible fixes and MINOR for functionality or breaking changes, with migration notes in the changelog.

1. 在分支上完成修改，经 PR 合入 `main`。同步 `CHANGELOG.md`、双语 README 和 `skills/landscape-academic-ppt/package.json` 中的版本标识。依赖改动时更新 `pnpm-lock.yaml`。
   Merge the changes into `main` via PR. Update the changelog, both READMEs, and the package version. Refresh the lockfile when dependencies change.
2. 在干净的项目目录测试安装与调用，重建并检查示例。确认 Git 只跟踪可公开的代码和素材。
   Test installation and invocation from a clean directory, rebuild and inspect the example, and review the tracked files for release.
3. 从审核通过的提交打标签并导出 ZIP。以下命令以从 `v0.1.0` 导出为例。
   Tag the reviewed commit and create a ZIP from the tagged tree. These commands use `v0.1.0` as the example.

   ```sh
   git tag -a v0.1.0 -m "Initial test release"
   git archive --format=zip --prefix=landscape-academic-ppt-v0.1.0/ --output=../landscape-academic-ppt-v0.1.0.zip v0.1.0
   ```

4. 首次获准公开后，将现有仓库关联到 GitHub 的空仓库。推送 `main` 与对应版本标签，从标签创建 GitHub Release，上传经检查的 ZIP。以后继续向同一远端提交新版本。已经公开的标签保留原历史，修正通过新版本发布。
   After approval for the first public release, connect the existing local repository to an empty GitHub repository. Push `main` and the matching tag, create a GitHub release from that tag, and attach the verified ZIP. Use the same remote for later releases and issue corrections under new tags.
