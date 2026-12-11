import React, { useState } from 'react';

interface PostImageProps extends Omit<React.ComponentPropsWithoutRef<'img'>, 'src'> {
  src?: string;
}

/**
 * An event or announcement image that renders nothing when the post has no
 * image or the image fails to load. There is deliberately no stock fallback
 * photo: a post without an image should look like it has none.
 */
const PostImage: React.FC<PostImageProps> = ({ src, onError, ...rest }) => {
  // Keyed by URL so a post that gets a new image tries again.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || src === failedSrc) return null;

  return (
    <img
      src={src}
      onError={(event) => {
        setFailedSrc(src);
        onError?.(event);
      }}
      {...rest}
    />
  );
};

export default PostImage;
