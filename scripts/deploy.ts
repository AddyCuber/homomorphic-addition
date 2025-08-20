import { network } from "hardhat";

// Deploy the SimplePaillier contract with toy parameters
// In real life, these would be much larger cryptographically secure values
async function main() {
  // Small demo numbers (not cryptographically secure)
  // In production, n should be the product of two large primes (1024+ bits)
  const n = 17n;  // Paillier modulus (toy example - normally p*q where p,q are large primes)
  const g = 18n;  // Generator, typically n+1 for simplicity

  console.log("🚀 Deploying SimplePaillier contract...");
  console.log(`   Using parameters: n=${n}, g=${g}`);
  console.log(`   Note: These are toy parameters for demo purposes only!`);

  try {
    // Connect to the default network
    const { viem } = await network.connect();
    
    // Deploy the contract using Hardhat's deployment system
    const contract = await viem.deployContract("SimplePaillier", [n, g]);
    const contractAddress = contract.address;
    
    console.log(`✅ SimplePaillier deployed successfully!`);
    console.log(`   Contract address: ${contractAddress}`);
    
    // Verify the deployment by reading some basic parameters
    const publicClient = await viem.getPublicClient();
    
    const deployedN = await publicClient.readContract({
      address: contractAddress,
      abi: [
        {
          "inputs": [],
          "name": "n",
          "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
          "stateMutability": "view",
          "type": "function"
        }
      ],
      functionName: "n"
    });
    
    const deployedG = await publicClient.readContract({
      address: contractAddress,
      abi: [
        {
          "inputs": [],
          "name": "g",
          "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
          "stateMutability": "view",
          "type": "function"
        }
      ],
      functionName: "g"
    });
    
    console.log(`\n📋 Deployment Verification:`);
    console.log(`   Deployed n: ${deployedN}`);
    console.log(`   Deployed g: ${deployedG}`);
    console.log(`   Expected n: ${n}`);
    console.log(`   Expected g: ${g}`);
    
    if (deployedN === n && deployedG === g) {
      console.log(`   ✅ Parameters match! Deployment successful.`);
    } else {
      console.log(`   ❌ Parameter mismatch! Something went wrong.`);
    }
    
    return contractAddress;
    
  } catch (error) {
    console.error(`❌ Deployment failed:`, error);
    process.exitCode = 1;
  }
}

// Execute the deployment
main().catch((error) => {
  console.error("💥 Deployment script failed:", error);
  process.exitCode = 1;
});