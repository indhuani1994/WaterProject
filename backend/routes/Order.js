const express = require('express')
const {isauth} = require('../middleware/isauth')
const { createorder, getUserOrder, getAllProduct, updateOrderStatus, getOrderGraph, cancelOrder, getUserAddresses, markOrderAsRead, MarkAllRead, requestReturn, verifyReturn, rejectReturn } = require('../controller/order')


const router = express.Router()


router.post("/order/create",isauth,createorder)
router.get('/user/order',isauth,getUserOrder)
router.get('/admin/order',isauth,getAllProduct)
router.put('/orderStatus/update/:id', isauth,updateOrderStatus)
router.get("/order-graph", isauth, getOrderGraph);
router.put('/order/cancel/:id', isauth, cancelOrder)
router.get('/user/addresses', isauth, getUserAddresses)
router.put("/order/:id/mark-read", isauth, markOrderAsRead);
router.put("/order/mark-all-read", isauth, MarkAllRead);
// user requests return
router.put("/order/request-return/:id", isauth, requestReturn);

// admin verifies return
router.put("/admin/order/verify-return/:id", isauth, verifyReturn);
router.put("/orders/:id/reject-return", isauth, rejectReturn);

module.exports = router