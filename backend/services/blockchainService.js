import { ethers } from 'ethers';
import dotenv from 'dotenv';
import fs from 'fs';

// Load environment variables from your .env file
dotenv.config();

// --- 1. Initial Setup: Provider, Wallet, and Contract ABI ---

// Establish a connection to the Polygon network using your RPC URL
const provider = new ethers.JsonRpcProvider(process.env.POLYGON_AMOY_RPC_URL);

// Create a wallet instance from your private key to sign transactions
const wallet = new ethers.Wallet(process.env.CONTRACT_OWNER_PRIVATE_KEY, provider);

// Load the contract's ABI (Application Binary Interface) from the compiled JSON file.
// The ABI tells our script how to format calls to the smart contract.
const contractJson = JSON.parse(fs.readFileSync('./contracts/compiled.json', 'utf8'));
const contractAbi = contractJson.contracts['AuditTrail.sol']['AuditTrail'].abi;
const contractAddress = process.env.SMART_CONTRACT_ADDRESS;

// Create a contract instance that is connected to your deployed contract and signed by your wallet
const auditTrailContract = new ethers.Contract(contractAddress, contractAbi, wallet);

console.log(`🔗 Blockchain service connected to contract at: ${contractAddress}`);


// --- 2. Service Functions: Interacting with the Smart Contract ---

/**
 * @dev Logs the creation of a new, saved document to the blockchain.
 * @param {string} fileHash - The SHA-256 hash of the original document.
 * @param {string} userAddress - The user's wallet address (placeholder).
 * @returns {Promise<string>} The blockchain transaction hash.
 */
export const logDocumentCreation = async (fileHash, userAddress) => {
  try {
    // Call the 'logNewDocument' function on the smart contract
    const tx = await auditTrailContract.logNewDocument(fileHash, wallet.address);
    await tx.wait(); // Wait for the transaction to be confirmed on the blockchain
    console.log(`✅ Document creation logged on blockchain. Tx: ${tx.hash}`);
    return tx.hash;
  } catch (error) {
    console.error('❌ Error logging document creation on blockchain:', error);
    throw new Error('Blockchain transaction for document creation failed.');
  }
};

/**
 * @dev Logs a redaction event for a saved document to the blockchain.
 * @param {string} fileHash - The SHA-256 hash of the original document being redacted.
 * @param {string} redactorAddress - The wallet address of the user performing the redaction.
 * @returns {Promise<string>} The blockchain transaction hash.
 */
export const logRedactionEvent = async (fileHash, redactorAddress) => {
  try {
    // Call the 'logRedaction' function on the smart contract
    const tx = await auditTrailContract.logRedaction(fileHash, wallet.address);
    await tx.wait();
    console.log(`✅ Document redaction logged on blockchain. Tx: ${tx.hash}`);
    return tx.hash;
  } catch (error) {
    console.error('❌ Error logging document redaction on blockchain:', error);
    throw new Error('Blockchain transaction for redaction event failed.');
  }
};

/**
 * @dev Verifies a document's hash against the one stored on the blockchain.
 * @param {string} fileHash - The hash of the local file to verify.
 * @returns {Promise<boolean>} True if the on-chain hash matches, false otherwise.
 */
export const verifyDocumentIntegrity = async (fileHash) => {
  try {
    // Call the 'getDocumentRecord' read-only function on the smart contract
    const documentRecord = await auditTrailContract.getDocumentRecord(fileHash);
    // The contract returns a struct; the hash is the first element in the array-like response.
    const onChainHash = documentRecord[0];
    return onChainHash === fileHash;
  } catch (error) {
    console.error('❌ Error verifying document integrity from blockchain:', error);
    return false;
  }
};

/**
 * @dev Retrieves the full redaction history for a document from the blockchain.
 * @param {string} fileHash - The hash of the original document.
 * @returns {Promise<Array>} An array of redaction log objects.
 */
export const getRedactionHistory = async (fileHash) => {
  try {
    // Call the 'getRedactionHistory' read-only function on the smart contract
    const history = await auditTrailContract.getRedactionHistory(fileHash);
    // Map the raw contract response to a more friendly JavaScript object format
    return history.map(log => ({
      redactor: log.redactor,
      timestamp: new Date(Number(log.timestamp) * 1000).toISOString(),
    }));
  } catch (error) {
    console.error('❌ Error retrieving redaction history from blockchain:', error);
    return [];
  }
};