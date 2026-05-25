import { expect } from "chai";
import { network } from "hardhat";
import type { Abi_RatingSystem } from "../generated/abis/RatingSystem.js";
import { loadAndExecuteDeploymentsFromFiles } from "../rocketh/environment.js";

const { provider, networkHelpers, ethers } = await network.create();

async function deployFixture() {
  const env = await loadAndExecuteDeploymentsFromFiles({ provider });
  const { address, abi } = env.get<Abi_RatingSystem>("RatingSystem");
  const ratingSystem = await ethers.getContractAt(abi, address);
  const [owner, user1, user2] = await ethers.getSigners();
  return { ratingSystem, owner, user1, user2 };
}

describe("RatingSystem", function () {
  it("addPoints начисляет очки и getPoints возвращает правильное значение", async function () {
    const { ratingSystem, user1 } = await networkHelpers.loadFixture(deployFixture);

    await ratingSystem.addPoints(user1.address, 150n);
    expect(await ratingSystem.getPoints(user1.address)).to.equal(150n);
  });

  it("addPoints эмитирует событие PointsAdded с правильными аргументами", async function () {
    const { ratingSystem, user1 } = await networkHelpers.loadFixture(deployFixture);

    await expect(ratingSystem.addPoints(user1.address, 75n))
      .to.emit(ratingSystem, "PointsAdded")
      .withArgs(user1.address, 75n, 75n);
  });

  it("чужой адрес не может вызвать addPoints — транзакция откатывается", async function () {
    const { ratingSystem, user1, user2 } = await networkHelpers.loadFixture(deployFixture);

    await expect(ratingSystem.connect(user2).addPoints(user1.address, 50n)).to.be.revertedWith("Not the owner");
  });
});
