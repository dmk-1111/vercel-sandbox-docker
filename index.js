import { Sandbox } from "@vercel/sandbox";

async function main() {
  try {
    // Create sandbox
    const sandbox = await Sandbox.create({
      name: "docker-sandbox"
    });

    console.log("Sandbox created");

    // Install Docker
    console.log("Installing Docker...");
    await sandbox.runCommand({
      sudo: true,
      cmd: "dnf",
      args: ["install", "-y", "docker"]
    });

    // Start Docker daemon
    console.log("Starting Docker daemon...");
    await sandbox.runCommand({
      sudo: true,
      cmd: "dockerd",
      detached: true
    });

    // Wait for Docker
    console.log("Waiting for Docker...");
    await sandbox.runCommand({
      cmd: "sh",
      args: [
        "-lc",
        "until sudo docker info >/dev/null 2>&1; do sleep 1; done"
      ]
    });

    // Pull image from Docker Hub
    console.log("Pulling image...");
    const imageName = "mrdark002/laravel_app:latest";

    await sandbox.runCommand({
      cmd: "docker",
      args: ["pull", imageName]
    });

    // Run container
    console.log("Starting container...");
    await sandbox.runCommand({
      cmd: "docker",
      args: [
        "run",
        "-d",
        "--name",
        "laravel_app",
        "-p",
        "8000:80",
        imageName
      ]
    });

    // Verify container
    const result = await sandbox.runCommand({
      cmd: "docker",
      args: ["ps"]
    });

    console.log("Running containers:");
    console.log(result.stdout);

    // Show logs
    const logs = await sandbox.runCommand({
      cmd: "docker",
      args: ["logs", "laravel_app"]
    });

    console.log("Container logs:");
    console.log(logs.stdout);

  } catch (error) {
    console.error(error);
  }
}

main();