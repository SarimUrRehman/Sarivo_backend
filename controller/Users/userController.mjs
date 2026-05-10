import User from "../../model/Users/users.mjs";
import bcrypt from "bcryptjs";

export const GetProfile = async (req, res)=>{
    try {
        const {id} = req.user;
       const loginUser = await User.findById(id).select("-password -resetPasswordToken -resetPasswordExpires");

       if(!loginUser){
        return res.status(404).json({error:"User Not Found"});
       }
       res.status(200).json({message:"User Detail fetched successfully",
        User:loginUser
       })


    } catch (error) {
        console.error(error);
        res.status(500).json({error:"Internal Server Error"});
    }
}

export const UpdateProfile = async (req , res)=>{
    try {
        const {id}= req.user;
        const {username , contactInfo , avatar } = req.body;

       const updateData = {};

       if(username) updateData.username = username;
       if(contactInfo) updateData.contactInfo = contactInfo;
       if(avatar) updateData.avatar = avatar;

       if (Object.keys(updateData).length === 0) {
  return res.status(400).json({ error: "No field required for update" });
}

const FindProfile = await User.findByIdAndUpdate(id,
            {$set: updateData},
            {new: true}
        ).select("-password -resetPasswordToken -resetPasswordExpires");

        if(!FindProfile){
            return res.status(404).json({error:"User not found"});
        }

        res.status(200).json({message:"User profile updated successfully",
            User:FindProfile
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({error:"Internal Server Error"});
    }
}

export const ChangePassword = async (req , res)=>{
    try {
        const {id} = req.user;
        const {oldPassword , newPassword} = req.body;

        if(!oldPassword || !newPassword){
            return res.status(400).json({error:"Missing required field"});
        }

        const Findpass = await User.findById(id);
        
          
        if(!Findpass){
            return res.status(404).json({error:"User profile not found"})
        }

        const IsMatched = await bcrypt.compare(oldPassword , Findpass.password);

        if(!IsMatched){
            return res.status(400).json({error:"old password is incorrect"});
        }

        const salt = await bcrypt.genSalt(10);
        const hashPass = await bcrypt.hash(newPassword , salt);

        Findpass.password = hashPass;
        await Findpass.save();
        res.status(200).json({message:"Password changed successfully",
            id: Findpass._id,
        email: Findpass.email,
        username: Findpass.username,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({error:"Internal server error"});
    }
}

export const updateAvatar = async (req, res) => {
  try {
    const { id } = req.user;
    const { avatar } = req.body;

    if (!avatar) {
      return res.status(400).json({ error: "Missing required field" });
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: { avatar } },
      { new: true }
    ).select("-password -resetPasswordToken -resetPasswordExpires");

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({
      message: "Avatar updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};


// User Management By Admin

export const GetAllUser = async (req, res) => {
  try {
    const { role, accountStatus, isVerifiedSeller, search, sort } = req.query;

    // ✅ only admin can access
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden: Admin only" });
    }

    const filter = {};
    if (role) filter.role = role;
    if (accountStatus) filter.accountStatus = accountStatus;
    if (isVerifiedSeller) filter.isVerifiedSeller = isVerifiedSeller === "true";

    let sortOption = { createdAt: -1 };
    if (sort === "asc") sortOption = { createdAt: 1 };
    if (sort === "desc") sortOption = { createdAt: -1 };

    if (search) {
      filter.$or = [
        { username: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }

    const users = await User.find(filter)
      .select("username email contactInfo avatar role accountStatus isVerifiedSeller")
      .sort(sortOption);

    res.status(200).json({
      message: "Users fetched successfully",
      users
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const UpdateUserRole = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden: Admin only" });
    }
    const {userId} = req.params;
    const {role } = req.body; // admin specifies which user
    if ( !role) {
      return res.status(400).json({ error: " role is required" });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: { role } },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({
      message: "Role updated successfully",
      user: updatedUser
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};


export const UpdateAccountStatus = async (req, res) => {
  try {
    const {userId} = req.params;
    const {accountStatus } = req.body;

    if (!accountStatus) {
      return res.status(400).json({ error: "accountStatus is required" });
    }

    let targetUserId = req.user.id; // default: self

    // if admin, they can update others
    if (req.user.role === "admin" && userId) {
      targetUserId = userId;
    } else if (req.user.role !== "admin" && userId && userId !== req.user.id) {
      return res.status(403).json({ error: "Forbidden: Cannot update other users" });
    }

    const user = await User.findByIdAndUpdate(
      targetUserId,
      { $set: { accountStatus } },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({
      message: "Account status updated successfully",
      user
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const DeleteUserAccount = async (req, res) => {
  try {
    const { userId } = req.params; // optional, for admin

    let targetUserId = req.user.id;

    if (req.user.role === "admin" && userId) {
      targetUserId = userId;
    } else if (req.user.role !== "admin" && userId && userId !== req.user.id) {
      return res.status(403).json({ error: "Forbidden: Cannot delete other users" });
    }

    const user = await User.findByIdAndDelete(targetUserId);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({
      message: "User account deleted successfully",
      user
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const GetUserById = async (req, res) => {
  try {
    const { userId } = req.params;

    // Validate that userId is provided
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    // Find user by ID
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Return user data
    res.status(200).json({
      message: "User fetched successfully!",
      user,
    });
  } catch (error) {
    console.error("Error in GetUserById:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
