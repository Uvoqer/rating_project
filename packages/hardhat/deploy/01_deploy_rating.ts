import { deployScript } from "../rocketh/deploy.js";
import * as artifacts from "../generated/artifacts/index.js";

export default deployScript(
  async env => {
    const { deployer } = env.namedAccounts;

    const ratingSystem = await env.deploy("RatingSystem", {
      account: deployer,
      artifact: artifacts.RatingSystem,
      args: [],
    });

    const owner = await env.read(ratingSystem, { functionName: "owner" });
    console.log("🏆 RatingSystem deployed. Owner:", owner);
  },
  {
    tags: ["RatingSystem"],
  },
);
