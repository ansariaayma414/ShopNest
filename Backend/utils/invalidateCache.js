import redisClient from "../config/redis.js"

export async function invalidateProductCache(){
    try{

        for await (const keys of redisClient.scanIterator({
            MATCH:"products:*",
            COUNT:100
        }))
        {
            if(keys.length > 0){
             const deletedCount = await redisClient.del(keys)
              console.log("Deleted keys : ", deletedCount)
            }
        }
        
    }
    catch(error){

        console.error("Error occured during cache invalidating : " , error)
    }
}

export default invalidateProductCache;