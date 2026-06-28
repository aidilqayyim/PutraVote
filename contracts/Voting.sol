// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Voting {
    struct Candidate {
        uint256 id;
        string name;
        string party;
        string imageURL;
        string slogan;
        string[] platform;
        uint256 voteCount;
    }
    
    Candidate[] public candidates;
    mapping(address => bool) public hasVoted;
    
    constructor() {
    string[] memory platform1 = new string[](3);
        platform1[0] = "Education funding";
        platform1[1] = "Health & Social Services";
        platform1[2] = "Economy";
        
        candidates.push(
            Candidate({
                id: 1,
                name: "Muhammad Iqbal",
                party: "PEMUDA",
                imageURL: "/muhammadiqbal.png",
                slogan: "Kita Bersama",
                platform: platform1,
                voteCount: 0
            })
        );
        
        string[] memory platform2 = new string[](3);
        platform2[0] = "Affordable housing";
        platform2[1] = "Climate action";
        platform2[2] = "Workers' rights";
        
        candidates.push(
            Candidate({
                id: 2,
                name: "Nur Dayana",
                party: "Pemanis",
                imageURL: "/nurdayana.png",
                slogan: "Undilah Dayana",
                platform: platform2,
                voteCount: 0
            })
        );
    }
    
    function getCandidateCount() public view returns (uint256) {
        return candidates.length;
    }
    
    function getCandidate(uint256 index) public view returns (
        uint256 id,
        string memory name,
        string memory party,
        string memory imageURL,
        string memory slogan,
        string[] memory platform,
        uint256 voteCount
    ) {
        require(index < candidates.length, "Candidate index out of bounds");
        Candidate storage c = candidates[index];
        return (c.id, c.name, c.party, c.imageURL, c.slogan, c.platform, c.voteCount);
    }
    
    function vote(uint256 candidateIndex) public {
        require(!hasVoted[msg.sender], "You have already voted");
        require(candidateIndex < candidates.length, "Invalid candidate");
        
        candidates[candidateIndex].voteCount += 1;
        hasVoted[msg.sender] = true;
    }
    
    function getVoteCount(uint256 candidateIndex) public view returns (uint256) {
        require(candidateIndex < candidates.length, "Invalid candidate");
        return candidates[candidateIndex].voteCount;
    }
    
    function checkIfVoted(address voter) public view returns (bool) {
        return hasVoted[voter];
    }
}
