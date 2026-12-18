import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import getScrollAnimation from '../utils/getScrollAnimation';
import { ScrollAnimationWrapper } from './Layout';

import { Image } from '../../components/atoms';

const features = [
  '24/7 Around-the-Clock Support',
  'Fast and Efficient Solutions',
  'Tailored Assistance for Your Needs',
  'Comprehensive Resources and Training',
];

function SupportFeature() {
  const scrollAnimation = useMemo(() => getScrollAnimation(), []);

  return (
    <div className="max-w-screen-xl mt-8 mb-6 sm:mt-14 sm:mb-14 px-6 sm:px-8 lg:px-16 mx-auto">
      <div className="grid grid-flow-row sm:grid-flow-col grid-cols-1 sm:grid-cols-2 gap-8 p  y-8 my-12">
        <ScrollAnimationWrapper className="flex w-full justify-end">
          <motion.div className="h-full w-full p-4" variants={scrollAnimation}>
            <Image src="../../src/assets/images/customer-support.png" alt="VPN Illustrasi" height={414} width={508} />
          </motion.div>
        </ScrollAnimationWrapper>
        <ScrollAnimationWrapper>
          <motion.div
            className="flex flex-col items-center justify-center m w-full lg:w-9/12"
            variants={scrollAnimation}
          >
            <h2 className="text-3xl font-extrabold leading-7 text-dark-grey-900 md:text-3xl hover:text-blue-300">
              Engine Support
            </h2>
            <p className="my-2 text-black-500 p-2">
              Get prompt, professional help whenever you need it to maximize your engine’s potential.
            </p>
            <ul className="text-black-500 w-full self-start list-inside ml-8  ">
              {features.map((feature, index) => (
                <motion.li
                  className="w-full relative circle-check custom-list p-5 border-2 border-blue-300 mt-4 rounded-md"
                  custom={{ duration: 2 + index }}
                  variants={scrollAnimation}
                  key={feature}
                  whileHover={{
                    scale: 1.1,
                    transition: {
                      duration: 0.2,
                    },
                  }}
                >
                  {feature}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </ScrollAnimationWrapper>
      </div>
    </div>
  );
}

export { SupportFeature };
