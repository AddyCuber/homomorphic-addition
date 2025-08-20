// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title Simple Paillier Encryption Demo
/// @notice This is NOT secure, only for educational purposes.
/// @dev This contract demonstrates the homomorphic addition property of Paillier encryption.
///      In real Paillier, we'd use much larger primes (1024+ bits), but here we use tiny numbers
///      so you can actually see what's happening without needing a supercomputer.
contract SimplePaillier {
    uint256 public n;        // The Paillier modulus (should be product of two primes)
    uint256 public nSquared; // n^2, used in all encryption operations
    uint256 public g;        // Generator, typically n+1 for simplicity

    /// @dev Constructor sets up the Paillier parameters
    /// @param _n The modulus (in real life, this would be p*q where p,q are large primes)
    /// @param _g The generator (usually n+1, but can be any value coprime to n^2)
    constructor(uint256 _n, uint256 _g) {
        n = _n;
        g = _g;
        nSquared = n * n;
        
        // In a real implementation, you'd verify that n is actually p*q
        // and that g is a valid generator, but we're keeping this simple
    }

    /// @notice Encrypts a message using Paillier encryption
    /// @dev Formula: c = g^m * r^n mod n^2
    ///      Where m is the message, r is random, and c is the ciphertext
    /// @param m The plaintext message to encrypt (must be < n)
    /// @param r The random value for encryption (must be coprime to n)
    /// @return The encrypted ciphertext
    function encrypt(uint256 m, uint256 r) public view returns (uint256) {
        // This is the core Paillier encryption formula
        // We compute g^m mod n^2, then r^n mod n^2, then multiply them
        return (modExp(g, m, nSquared) * modExp(r, n, nSquared)) % nSquared;
    }

    /// @notice Performs homomorphic addition on two ciphertexts
    /// @dev This is the magic! Multiplying ciphertexts = adding plaintexts
    ///      If c1 = Enc(m1) and c2 = Enc(m2), then c1 * c2 mod n^2 = Enc(m1 + m2)
    /// @param c1 First ciphertext
    /// @param c2 Second ciphertext  
    /// @return The ciphertext of the sum (c1 * c2 mod n^2)
    function homomorphicAdd(uint256 c1, uint256 c2) public view returns (uint256) {
        // This is why Paillier is so cool - multiplication in ciphertext space
        // equals addition in plaintext space!
        return (c1 * c2) % nSquared;
    }

    /// @notice Fast modular exponentiation using binary method
    /// @dev This prevents overflow and makes large exponentiations feasible
    ///      We use the "square and multiply" algorithm here
    /// @param base The base number
    /// @param exp The exponent
    /// @param mod The modulus
    /// @return result base^exp mod mod
    function modExp(uint256 base, uint256 exp, uint256 mod) internal pure returns (uint256 result) {
        result = 1;
        base = base % mod;
        
        // Keep squaring the base and halving the exponent
        // If exponent is odd, multiply result by current base
        while (exp > 0) {
            if (exp % 2 == 1) {
                result = (result * base) % mod;
            }
            exp = exp / 2;
            base = (base * base) % mod;
        }
    }

    /// @notice Helper function to get the current parameters
    /// @return The current n, g, and n^2 values
    function getParameters() public view returns (uint256, uint256, uint256) {
        return (n, g, nSquared);
    }
}