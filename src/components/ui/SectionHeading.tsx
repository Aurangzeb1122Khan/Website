
type SectionHeadingProps = {
  label: string;
  title: string;
  description?: string;
};

export default function SectionHeading({
  label,
  title,
  description,
}: SectionHeadingProps) {
  return (
    <div>
      <p className="mb-3 text-sm font-semibold text-blue-400">
        {label}
      </p>

      <h2 className="text-3xl font-bold text-white md:text-4xl">
        {title}
      </h2>

      {description && (
        <p className="mt-4 max-w-2xl leading-7 text-gray-400">
          {description}
        </p>
      )}
    </div>
  );
}