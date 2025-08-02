const WebSocket=require('ws');
const wss=new WebSocket.Server({port:3001});

const servers=[];

wss.on('connection',function connection(ws){
    ws.on('error',(error)=>{
        console.log('WebSocket error:', error);
    });
    servers.push(ws);
    ws.on('message',function incoming(message){
        let parsedMessage=JSON.parse(message);
        parsedMessage.client=ws;
        servers.map(socket=>socket.send(JSON.stringify(parsedMessage)));   
    });
});

console.log('Relayer WebSocket server is running on ws://localhost:3001');