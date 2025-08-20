import { network } from "hardhat";
import * as readline from "readline";

// Interactive demo that lets users input their own numbers for homomorphic encryption
// This shows the magic of Paillier encryption with real user input!

async function main() {
  console.log("🔐 Interactive Paillier Homomorphic Encryption Demo");
  console.log("=================================================");
  console.log("Note: Using toy parameters (n=17, g=18) for demo purposes only!");
  console.log("Real-world implementations need much larger numbers for security.\n");

  // Connect to the network and deploy contract
  const networkConnection = await network.connect();
  const viem = networkConnection.viem;
  
  // These are toy parameters - in real life, n would be 1024+ bits
  const n = 17n;  // Should be p*q where p,q are primes (here 17 is prime itself)
  const g = 18n;  // Generator, typically n+1
  
  console.log("📋 Deploying SimplePaillier contract...");
  const contract = await viem.deployContract("SimplePaillier", [n, g]);
  const contractAddress = contract.address;
  console.log(`✅ Contract deployed at: ${contractAddress}\n`);
  
  const publicClient = await viem.getPublicClient();
  
  // Create readline interface for user input
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  // Helper function to get user input
  const getUserInput = (question: string): Promise<string> => {
    return new Promise((resolve) => {
      rl.question(question, (answer) => {
        resolve(answer);
      });
    });
  };
  
  try {
    // Get first number from user
    const input1 = await getUserInput("Enter first number (0-16): ");
    const num1 = BigInt(parseInt(input1));
    
    // Validate input
    if (num1 < 0n || num1 >= n) {
      console.log(`❌ Number must be between 0 and ${n-1n} for our toy parameters!`);
      rl.close();
      return;
    }
    
    // Get second number from user
    const input2 = await getUserInput("Enter second number (0-16): ");
    const num2 = BigInt(parseInt(input2));
    
    // Validate input
    if (num2 < 0n || num2 >= n) {
      console.log(`❌ Number must be between 0 and ${n-1n} for our toy parameters!`);
      rl.close();
      return;
    }
    
    console.log("\n🔐 Starting Homomorphic Encryption Demo...");
    console.log("===========================================");
    
    // Encrypt both numbers
    console.log(`📝 Your numbers: ${num1} and ${num2}`);
    console.log(`🎯 Expected sum: ${num1 + num2}`);
    
    // Encrypt first number
    const enc1 = await publicClient.readContract({
      address: contractAddress,
      abi: [{
        "inputs": [{"internalType": "uint256", "name": "m", "type": "uint256"}],
        "name": "encrypt",
        "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
        "stateMutability": "pure",
        "type": "function"
      }],
      functionName: "encrypt",
      args: [num1]
    });
    
    // Encrypt second number
    const enc2 = await publicClient.readContract({
      address: contractAddress,
      abi: [{
        "inputs": [{"internalType": "uint256", "name": "m", "type": "uint256"}],
        "name": "encrypt",
        "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
        "stateMutability": "pure",
        "type": "function"
      }],
      functionName: "encrypt",
      args: [num2]
    });
    
    console.log(`🔒 Enc(${num1}): ${enc1}`);
    console.log(`🔒 Enc(${num2}): ${enc2}`);
    
    // Perform homomorphic addition
    const homomorphicResult = await publicClient.readContract({
      address: contractAddress,
      abi: [{
        "inputs": [
          {"internalType": "uint256", "name": "c1", "type": "uint256"},
          {"internalType": "uint256", "name": "c2", "type": "uint256"}
        ],
        "name": "homomorphicAdd",
        "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
        "stateMutability": "pure",
        "type": "function"
      }],
      functionName: "homomorphicAdd",
      args: [enc1, enc2]
    });
    
    // Encrypt the expected sum directly for comparison
    const expectedSum = (num1 + num2) % n;  // Handle overflow for toy parameters
    const directEncryption = await publicClient.readContract({
      address: contractAddress,
      abi: [{
        "inputs": [{"internalType": "uint256", "name": "m", "type": "uint256"}],
        "name": "encrypt",
        "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
        "stateMutability": "pure",
        "type": "function"
      }],
      functionName: "encrypt",
      args: [expectedSum]
    });
    
    console.log("\n✨ THE MAGIC HAPPENS HERE:");
    console.log(`🧮 Enc(${num1}) × Enc(${num2}) mod n² = ${homomorphicResult}`);
    console.log(`🎯 Direct Enc(${expectedSum}) = ${directEncryption}`);
    
    // Check if homomorphic addition worked
    if (homomorphicResult === directEncryption) {
      console.log("\n🎉 SUCCESS! Homomorphic addition works perfectly!");
      console.log(`   We computed ${num1} + ${num2} = ${expectedSum} without ever decrypting!`);
      console.log("   This proves we can do math on encrypted data! 🔐➕🔐");
    } else {
      console.log("\n❌ Something went wrong with the homomorphic addition.");
      console.log("   This might be due to our toy parameters or overflow.");
    }
    
    console.log("\n💡 What just happened?");
    console.log("   1. We encrypted your two numbers separately");
    console.log("   2. We multiplied the encrypted values (this is the 'addition' in encrypted space)");
    console.log("   3. The result equals encrypting the sum directly!");
    console.log("   4. We never had to decrypt anything to do the math! 🤯");
    
  } catch (error) {
    console.error("❌ Error during demo:", error);
  } finally {
    rl.close();
  }
}

// Handle any errors and run the demo
main().catch((error) => {
  console.error("💥 Demo failed:", error);
  process.exitCode = 1;
});