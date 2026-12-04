const { spawnSync } = require("child_process");
const path = require("path");

const root = path.join(__dirname, "..");
const env = {
  ...process.env,
  INLINE_RUNTIME_CHUNK: "false",
  GENERATE_SOURCEMAP: "false",
  PUBLIC_URL: ".",
};

const result = spawnSync(
  process.execPath,
  [path.join(root, "node_modules", "react-scripts", "scripts", "build.js")],
  { stdio: "inherit", env, cwd: root }
);

process.exit(result.status === null ? 1 : result.status);
