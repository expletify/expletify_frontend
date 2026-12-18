import React from 'react';
import { Card } from '@components/molecules';
import { EmailVerificationForm } from '@components/organisms';
import { BsCheck2Square } from 'react-icons/bs';
import { Icon } from '@components/atoms';

function EmailVerificationPage() {
  return (
    <div className=" flex flex-col items-center justify-center min-h-screen bg-skin-theme">
      <Card
        title={
          <div className="flex gap-3 justify-center">
            <Icon icon={BsCheck2Square} />
            <h2>Confirm Your Email Address</h2>
          </div>
        }
        className="w-full max-w-md p-4"
      >
        <div className="flex flex-col justify-center items-center gap-6">
          <p className="text-center text-mg">
            In case you have not received the code, retry after some time, or contact our support team
          </p>
          <EmailVerificationForm />
        </div>
      </Card>
    </div>
  );
}

export { EmailVerificationPage };
