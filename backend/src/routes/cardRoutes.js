import express from 'express'
import { getCards, getMultipleCards, renderCardImage, getCardPrints } from '../controllers/cardController.js'

const router = express.Router()

router.get('/', getCards)
router.post('/batch', getMultipleCards)
router.post('/render', renderCardImage)
router.get('/prints', getCardPrints)

export default router
