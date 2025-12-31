// No import needed for Node 18+
const API_URL = 'http://localhost:5243/api';

async function testPrincipalData() {
    console.log("1. Logging in as Principal...");
    try {
        const loginRes = await fetch(`${API_URL}/Auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ Username: 'principal@school.com', Password: 'password' })
        });

        if (!loginRes.ok) {
            console.error("Login failed!", await loginRes.text());
            return;
        }

        const loginData = await loginRes.json();
        const token = loginData.token;
        console.log("Login successful. Token acquired.");

        console.log("2. Fetching Pending Leaves...");
        const leavesRes = await fetch(`${API_URL}/Leave/pending`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!leavesRes.ok) {
            console.error("Failed to fetch leaves!", await leavesRes.text());
            return;
        }

        const leaves = await leavesRes.json();
        console.log(`Success! Found ${leaves.length} pending leaves.`);
        console.log(JSON.stringify(leaves, null, 2));

    } catch (err) {
        console.error("Test failed:", err);
    }
}

testPrincipalData();
