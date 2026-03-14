import fixlyLogo from '../../assets/fixly logo.jpeg';

const BrandLogo = ({
  showText = true,
  imageClassName = 'w-10 h-10',
  textClassName = 'text-2xl font-bold text-blue-600',
  alt = 'Fixly logo',
}) => {
  return (
    <>
      <img src={fixlyLogo} alt={alt} className={`${imageClassName} object-contain rounded-lg`} />
      {showText && <span className={textClassName}>Fixly</span>}
    </>
  );
};

export default BrandLogo;
