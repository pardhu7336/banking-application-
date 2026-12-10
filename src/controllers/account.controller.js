const accountModel = require("../models/account.model")


async function createAccountController(req,res){
   const user = req.user;

   const account = await accountModel.create({
    user:user._id
})
   res.status(201).json({message:"Account created successfully", account})
}

async function getAllAccountsController(req, res) {
      try {
         const accounts = await accountModel.find().populate('user', 'username email');
         res.status(200).json({ accounts });
         
      } catch (error) {
         console.error('Error fetching accounts:', error);
         res.status(500).json({ message: 'Internal server error' });

      }

   }

async function getAccountBalanceController(req,res){
   const {accountId} = req.params;

   const account = await accountModel.findOne({
      _id: accountId,
      user: req.user._id
   })
    if (!account) {
        return res.status(404).json({
            message: "Account not found"
        })
    }

    const balance = await account.getBalance();

    res.status(200).json({
        accountId: account._id,
        balance: balance
    })

}
module.exports = {createAccountController, getAllAccountsController,getAccountBalanceController }