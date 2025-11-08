
export async function login(email, password) {
    await delay(2000);

    return new Response(JSON.stringify({ accessToken: '1' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
    });
}

function delay(ms) {
    return new Promise((e) => setTimeout(e, ms));
}
