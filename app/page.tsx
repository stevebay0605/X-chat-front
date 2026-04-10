'use client'
import { use, useEffect, useState } from "react";
import { socket } from "./socket";
import { cn } from "@/lib/utils";
import { ChatMessage, User } from "@/types/types";
import { UserStar } from "lucide-react";
import { Button } from "@/components/ui/button";


export default function Home() {
  const [isConnected, setIsConnected] = useState(false);
  const [transport, setTransport] = useState("N/A");
  const [isLoading, setIsLoading] = useState<boolean>(false )
  const [user , setUser] = useState<User>({username:''})
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [userInput , setUserInput] = useState('')
  const [newMessage , setNewMessge] = useState<ChatMessage | null>(null)

  const handleMessage=(msg:ChatMessage)=>{
      setNewMessge(msg)   
    }

  useEffect(()=>{
    function handleUpdate(){
      if(newMessage && newMessage.user.username !== user.username){
      setMessages((prev)=>[...prev ,newMessage])
      setNewMessge(null)

    }

    }
    handleUpdate()

  },[newMessage])

  useEffect(() => {
    if (socket.connected) {
      onConnect();
    }

    function onConnect() {
      setIsConnected(true);
      setTransport(socket.io.engine.transport.name);

      socket.io.engine.on("upgrade", (transport) => {
        setTransport(transport.name);
      });
    }

    function onDisconnect() {
      setIsConnected(false);
      setTransport("N/A");
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("chat-response", handleMessage)

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, []);

  
  function sendMessage(){
    try {
      const msg:ChatMessage={user,content:userInput , time:Date.now()}
      socket.emit('chat', msg)
      setUserInput('')
      setMessages((prev)=>[...prev , msg])
    } catch (error) {
      console.log(error)
      
    }
  }

  return (
    <div className="p-6 flex flex-col gap-4 items-start justify-center">
      <div>
        <div className="text-3xl font-bold ">X-CHAT</div>
        <div className="text-muted-foreground text-sm">
          Your best chat app <span className={cn("text-red-400" ,isConnected && "text-green-400")}>
          {isConnected ? "Connected":"Not connected"}

          </span>
        </div>
        <div>
          <div>
            Username
          </div>
          <div>
            <input type="text" placeholder="jean"  value={user.username} onChange={(e)=>setUser({username:e.target.value}) }/>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 p-2 h-[50svh] max-h-[50svh] border w-full rounded-[10px] overflow-scroll">
        {messages.map((msg, i)=>{
          const isUser =msg.user.username===user.username
          return <div className={cn('p-2 rounded-[10px] shadow bg-yellow-500 text-background mr-[30px]', isUser && "bg-muted ml-[30px] mr-[0px] text-foreground")} key={i}>
            <div className="flex gap-2 items-center">
              <div className="underline">{msg.user.username}</div>
              <span className="text-[12px] " >{(new Date(msg.time)).toLocaleTimeString()}</span>
            </div>
            <div>
              {msg.content}
            </div>
          </div>


        })}


      </div>
      

      <div className="flex gap-2 justify-between items-center w-full">
        <input className="p-2 bg-muted rounded-[10px] max-w-[75%]" type="text" placeholder="Enter a message" value={userInput} onChange={(e)=>setUserInput(e.target.value)} />
        <div><Button onClick={sendMessage}>
          Send</Button></div>
      </div>
    </div>
  );
}
