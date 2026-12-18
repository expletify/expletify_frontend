import React from 'react';
import { Link } from 'react-router-dom';
import { Image } from '@components/atoms';
import { Card } from '@components/molecules';
import { RequestaDemoForm } from '@components/organisms/request-demo-form/request-demo-form.organism';
import { VLink } from '@components/atoms/link/v-link.atom';

function RequestaDemoPage() {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* LEFT: Image Section */}
      <div className="w-full lg:w-1/2 h-64 sm:h-96 lg:h-screen bg-theme-secondary-dark flex items-center justify-center">
        <Image
          src="src/assets/images/request-demo.jpg"
          className="w-full h-full object-cover lg:object-contain object-center"
        />
      </div>

      {/* RIGHT: Form Section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-10 sm:px-10 lg:px-16">
        <div className="w-full max-w-md flex flex-col gap-6">
          {/* Title */}
          <Link
            to="/"
            className="text-center lg:text-left header-1 !text-theme-info font-[kufam] cursor-pointer hover:opacity-85 transition-opacity block w-fit mx-auto lg:mx-0"
          >
            Expletify
          </Link>

          {/* Subtitle */}
          <div className="text-center lg:text-left space-y-1">
            <p className="text-base sm:text-lg text-theme-secondary">Experience the Power!</p>
            <p className="header-2 !text-theme-info">Request a Live Demo</p>
          </div>

          {/* Demo Form */}
          <div className="w-full">
            <Card className="shadow-md">
              <RequestaDemoForm />
            </Card>
          </div>

          {/* Divider 
          <div className="w-full flex items-center justify-center my-4">
            <hr className="flex-1 border border-y-1 bg-skin-theme-invert" />
            <div className="px-4 text-sm text-theme-secondary">or</div>
            <hr className="flex-1 border border-y-1 bg-skin-theme-invert" />
          </div> */}

          {/* CTA 
          <VButton className="w-full sm:w-auto">Contact Our Team</VButton> */}

          {/* Back to Login */}
          <div className="flex flex-wrap justify-center lg:justify-start items-center gap-1 text-sm sm:text-base mt-2">
            <span>Already a user?</span>
            <VLink to="/sign-in">Login</VLink>
          </div>
        </div>
      </div>
    </div>
  );
}

export { RequestaDemoPage };
