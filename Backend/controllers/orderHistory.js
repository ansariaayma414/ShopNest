import Orders from "../models/orders.js";

export async function getOrder(req, res) {

    try{
  const userId = req.session?.user?._id;
  const { page = 1, limit = 10 } = req.query;

  const pageNumber = Number(page)
  const limitNumber = Number(limit)

  if(!Number.isInteger(pageNumber) || 
    !Number.isInteger(limitNumber)||
    pageNumber < 0 ||
    limitNumber < 0 ||
    limitNumber > 100){
        return res.status(400).json({
            message:"Please enter a valid page.no or limit"
        })
}

    if (!userId) {
    return res.status(401).json({
      message: "User not found",
    });
  }

  const skip = (pageNumber - 1) * limitNumber

  const orders = await Orders.find({ userId })
  .sort({ createdAt: -1 })
  .skip(skip)
  .limit(limitNumber + 1)

  const hasNext = orders.length > limitNumber

  if(hasNext){
    orders.pop()
  }

  return res.status(200).json({
    message:"Order retrieve successfully",
    orders
  })
}

catch(error){

    console.error("Error occured during retrieving the product " , error)

    return res.status(500).json({
        message:"Internal server problem"
    })
}
}
