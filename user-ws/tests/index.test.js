const WebSocket = require('ws');

const WSS_SERVER_URL = "ws://localhost:8080";
const WSS_SERVER_URL2= "ws://localhost:8081";

const testCase1 = async () => {
    try {
        const client1 = new WebSocket(WSS_SERVER_URL);
        const client2 = new WebSocket(WSS_SERVER_URL2);
        await new Promise(resolve => {
            let count = 0;
            client1.on('open', function open() {
                console.log('Client 1 connected');
                ++count;
                if (count == 2) {
                    resolve();
                }
            });

            client2.on('open', function open() {
                console.log('Client 2 connected');
                ++count;
                if (count == 2) {
                    resolve();
                }
            });

        })

        //test to join a room
        await new Promise(resolve => {
            let message = JSON.stringify({
                type: 'join',
                room: 'Room-1'
            });
            function onJoin(data) {
                const msg = JSON.parse(data);
                console.log('Client1 joined', msg.room)
                if (msg.type === 'join-confirm' && msg.room === 'Room-1') {
                    client1.off('message', onJoin); // Correctly remove this listener
                    resolve();
                }
            }
            client1.on('message', onJoin);
            client1.send(message);
        });

        await new Promise(resolve => {
            let message = JSON.stringify({
                type: 'join',
                room: 'Room-1'
            });
            function onJoin(data) {
                const msg = JSON.parse(data);
                console.log('Client2 joined', msg.room)
                if (msg.type == 'join-confirm' && msg.room === 'Room-1') {
                    client2.off('message', onJoin); // Correctly remove this listener
                    resolve();
                }
            }
            client2.on('message', onJoin);
            client2.send(message);
        })

        //test to send and receive messages from client1 to client2
        await new Promise(resolve => {

            let message = JSON.stringify({
                type: 'message',
                room: 'Room-1',
                content: `Hello from Client 1 ${Date.now()}`
            });

            client1.send(message, function ack() {
                console.log('Message sent');
            });

            //client2 should receive the message
            client2.on('message', function (data) {
                console.log('Client 2 received:', data.toString());
                resolve();
            });
        });
        console.log('Test case 1 completed');
    } catch (error) {
        console.error('Error in test case 1:', error);
    }
}

testCase1();