

async function reproduce() {
    try {
        const response = await fetch('http://localhost:5000/api/users/1', {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: 'Test User',
                avatar: '🦊',
            }),
        });

        const text = await response.text();
        console.log(`Status: ${response.status}`);
        console.log(`Body: ${text}`);
    } catch (error) {
        console.error('Error reproducing issue:', error);
    }
}

reproduce();
