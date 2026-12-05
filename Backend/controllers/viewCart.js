
export async function viewCart(req,res){

    try{
//     const userId = req.session?.user?.id

//     if(!userId){
//        return res.status(401).json({
//             message:"Please login first to view cart"
//         })
//    }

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