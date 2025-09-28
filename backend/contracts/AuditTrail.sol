// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title AuditTrail
 * @dev This contract stores immutable audit logs for document redaction events.
 */
contract AuditTrail {
    
    address public owner;

    struct DocumentLog {
        string fileHash;
        address user;
        uint256 timestamp;
    }

    // RENAMED: This struct now specifically represents a redaction event.
    struct RedactionLog {
        address redactor;
        uint256 timestamp;
    }

    mapping(string => DocumentLog) public documentRecords;
    // RENAMED: This mapping now stores the history of redaction events.
    mapping(string => RedactionLog[]) public redactionHistory;

    event DocumentCreated(
        string indexed fileHash,
        address indexed user,
        uint256 timestamp
    );

    // RENAMED: This event is now more specific.
    event DocumentRedacted(
        string indexed fileHash,
        address indexed redactor,
        uint256 timestamp
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "AuditTrail: Caller is not the owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function logNewDocument(string memory _fileHash, address _user) external onlyOwner {
        require(documentRecords[_fileHash].timestamp == 0, "AuditTrail: Document hash already exists");
        documentRecords[_fileHash] = DocumentLog({
            fileHash: _fileHash,
            user: _user,
            timestamp: block.timestamp
        });
        emit DocumentCreated(_fileHash, _user, block.timestamp);
    }

    /**
     * @dev RENAMED: Records a redaction event for an existing document.
     * @param _fileHash The SHA-256 hash of the ORIGINAL document being redacted.
     * @param _redactor The address of the user performing the redaction.
     */
    function logRedaction(string memory _fileHash, address _redactor) external onlyOwner {
        require(documentRecords[_fileHash].timestamp != 0, "AuditTrail: Document does not exist");
        redactionHistory[_fileHash].push(RedactionLog({
            redactor: _redactor,
            timestamp: block.timestamp
        }));
        emit DocumentRedacted(_fileHash, _redactor, block.timestamp);
    }

    function getDocumentRecord(string memory _fileHash) external view returns (DocumentLog memory) {
        return documentRecords[_fileHash];
    }

    /**
     * @dev RENAMED: Retrieves the complete redaction history for a document.
     * @param _fileHash The hash of the original document.
     * @return An array of RedactionLog structs.
     */
    function getRedactionHistory(string memory _fileHash) external view returns (RedactionLog[] memory) {
        return redactionHistory[_fileHash];
    }
}