const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8081 });

//utility function to broadcast messages to all clients in a specific room
const broadcastToRoom = (room, message, sender) => {
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN && client.room === room && client !== sender) {
            client.send(JSON.stringify({
                type: 'message',
                room,
                content: message
            }));
        }
    });
};

let rooms = [];

const RELAYER_WS_URL = 'ws://localhost:3001';
const relayerWs = new WebSocket(RELAYER_WS_URL);
relayerWs.on('message', (message) => {
    console.log('Relayer client on ws received message:', JSON.parse(message));
    let parsedMessage = JSON.parse(message);
    if (parsedMessage.type === 'message') {
        const room = parsedMessage.room;
        broadcastToRoom(room, parsedMessage.content, parsedMessage.client);
    }
})

wss.on('connection', function connection(ws) {
    console.log('New client connected');
    ws.on('error', (error) => {
        console.log('WebSocket error:', error);
    })
    ws.on('message', function incoming(message) {
        let parsedMessage = JSON.parse(message);
        console.log('Received message:', parsedMessage);

        if (parsedMessage.type === 'join') {
            if (!rooms.includes(parsedMessage.room)) {
                rooms.push(parsedMessage.room);
            }
            ws.room = parsedMessage.room;
            console.log(`Client joined room: ${parsedMessage.room}`);
            ws.send(JSON.stringify({ type: 'join-confirm', room: parsedMessage.room }));
        }
        else if (parsedMessage.type === 'message') {
            console.log(`Message from ${ws.room}: ${parsedMessage.content}`);
            broadcastToRoom(ws.room, parsedMessage.content, ws);
            relayerWs.send(JSON.stringify({
                type: 'message',
                room: ws.room,
                content: parsedMessage.content
            }));
        }
        else {
            console.log('Unknown message type:', parsedMessage.type);
        }
    });
    ws.on('close', () => {
        console.log('Client disconnected');
    })
});

console.log('WebSocket server is running on ws://localhost:8081');