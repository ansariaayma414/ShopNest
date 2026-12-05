import rateLimit from "express-rate-limit"

export const loginLimiter = rateLimit({
    windowMs:60 * 1000,
    limit:5,
    message:{
        message:"Too many login attempts. Please try again after a minute"
    },
    standardHeaders:"draft-7",
    legacyHeaders:false
});