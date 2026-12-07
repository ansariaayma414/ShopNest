
export async function viewCart(req,res){

    try{
    return res.status(201).json({
    items:req.session.cart ?? []
   })
} 
catch(error){
    res.status(500).json({
        message:"Oops! Something went wrong please try again later"
    })
}
}