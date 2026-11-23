import React from 'react';
import { httpRequest } from '../../config';
import { signOut } from '../../store/actions';
import { useDispatch, useSelector } from 'react-redux';

const AccountStatus = () => {
    const dispatch = useDispatch();
    const user = useSelector(({ auth }) => auth.user);

    const username = user?.userName;

    

    const checkaccount = async () => {
        console.log("User Name for Check the Account status:", username);
        try {
           
            const res = await httpRequest.get(`user/isanychange?uname=${username}`);
            const result =  res.data;
      console.log("Account Verification Data",result);

      const data = result.Result;
      console.log("Fitlered Verification Data",data);

      if(data === true){
        dispatch(signOut());
      }

            
      
          } catch (error) {
            console.error('Error checking account:', error);
          }
      };
    
      return {
        checkaccount,
      };

   
};

// Exporting component and function
export default AccountStatus;
