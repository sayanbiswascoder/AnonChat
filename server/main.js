const { createServer } = require("http");
const { Server } = require("socket.io");

const httpServer = createServer();
const io = new Server(httpServer, {
    cors: {
        origin: "*"
    }
});


let onlineUsers = []
let filledRooms = {

}
let unfilledRooms = {}


io.on("connection", socket => {
    onlineUsers.push(socket.id)
    
    let roomName;
    io.emit("online-count", io.engine.clientsCount);

    socket.on("request-new-chat", (name, callback)=> {
        findMatch(socket, name, callback);
    })

    function findMatch(socket, name, callback) {
        if(Object.keys(unfilledRooms).length == 0){
            let rid = socket.id + "room";
            unfilledRooms[rid] = {
                person1: {
                    id: socket.id,
                    name: name
                }
            }
            roomName = rid;
            socket.join(rid);
            callback({ id: rid });
        }else{
            let randomRoomKey = Object.keys(unfilledRooms)[Math.floor(Math.random() * Object.keys(unfilledRooms).length)];
            unfilledRooms[randomRoomKey].person2 = {
                id: socket.id,
                name: name
            }
            roomName = randomRoomKey;
            socket.join(randomRoomKey);
            filledRooms[randomRoomKey] = unfilledRooms[randomRoomKey];
            
            // Notify both to start
            io.to(randomRoomKey).emit("start-chat", randomRoomKey); 
            // Also emit connectionStatus if needed for legacy compatibility
            io.to(randomRoomKey).emit("connectionStatus", true);
            
            delete unfilledRooms[randomRoomKey];
            callback({ id: randomRoomKey }); // Callback for the joining user
        }
    }

    socket.on("send", (id, name, messege)=> {
        console.log(id, name, messege)
        io.to(id).except(socket.id).emit("receive", name, messege)
    })

    // Typing Events
    socket.on("typing", (roomId) => {
        if(roomId) io.to(roomId).except(socket.id).emit("partner-typing");
    });

    socket.on("stop-typing", (roomId) => {
        if(roomId) io.to(roomId).except(socket.id).emit("partner-stop-typing");
    });

    // Skip Partner
    socket.on("skip-partner", (roomId) => {
        if(roomId) {
            socket.leave(roomId);

            // Case 1: Waiting in unfilledRooms (user skipped while searching)
            if (unfilledRooms[roomId]) {
                delete unfilledRooms[roomId];
            }
            // Case 2: In a filled room (active chat)
            else if (filledRooms[roomId]) {
                io.to(roomId).except(socket.id).emit("partner-disconnected");
                delete filledRooms[roomId];
            }
        }
    });

    socket.on("disconnect", ()=> {
        onlineUsers.splice(onlineUsers.indexOf(socket.id), 1)
        io.emit("online-count", io.engine.clientsCount);
        
        // Find if user was in a room and notify partner
        // This is a naive search, could be optimized with a map
        for (const [rid, room] of Object.entries(filledRooms)) {
            if (room.person1.id === socket.id || room.person2.id === socket.id) {
                io.to(rid).emit("partner-disconnected");
                delete filledRooms[rid];
                break;
            }
        }
        
        // Also check unfilled rooms to remove pending
        for (const [rid, room] of Object.entries(unfilledRooms)) {
             if (room.person1.id === socket.id) {
                delete unfilledRooms[rid];
                break;
            }
        }
    })
})



httpServer.listen(8000);

