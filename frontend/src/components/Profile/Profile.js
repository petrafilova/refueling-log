import React, { Fragment } from 'react';
import ChangePassword from '../Auth/ChangePassword';
import DeleteUser from '../Auth/DeleteUser';
import { exportData } from '../../lib/api';

const Profile = () => {
    return (
        <Fragment>
            <h1>Profil</h1>
            <ChangePassword  />
            <div className='smFullWidth'>
                <button className='w3-button w3-indigo add-button-margin smFullWidth' onClick={exportData}>Exportovať dáta</button>
            </div>
            <DeleteUser />
        </Fragment>
    );
};

export default Profile;
