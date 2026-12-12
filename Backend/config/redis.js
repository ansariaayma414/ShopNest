// Creates redis connection that should run before server start

import {createClient} from "redis"

const redisClient = createClient({
    url:process.env.REDIS_URL
})

redisClient.on("error",(err)=>{
    console.log("Error",err)
})


export default redisClient;