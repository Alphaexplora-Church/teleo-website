import React from 'react';
import type { FeedPostModel } from '../models/homeTypes';
import type { MyRegistration } from '../../events/models/registrationTypes';
import FeedRegisterBar from '../../events/views/FeedRegisterBar';
import PostTypeLabel from './PostTypeLabel';
import PostImage from './PostImage';

interface FeedPostProps {
  post: FeedPostModel;
  first?: boolean;
  onOpen: () => void;
  /** Opens the event with its register sheet; without it the card has no Register strip. */
  onRegister?: () => void;
  registration?: MyRegistration;
  isLoadingRegistrations?: boolean;
}

const FeedPost: React.FC<FeedPostProps> = ({ post, first, onOpen, onRegister, registration, isLoadingRegistrations = false }) => (
  <article className={`border-b border-[#ececec] px-5 pb-6 ${first ? 'pt-1' : 'pt-6'}`}>
    <div className="mb-4 flex items-center gap-3">
      {post.authorAvatarUrl
        ? <img src={post.authorAvatarUrl} alt="" className="h-8 w-8 shrink-0 rounded-full bg-[#DBE0E4] object-cover" />
        : <div className="h-8 w-8 shrink-0 rounded-full bg-[#DBE0E4]" aria-hidden="true" />}
      <div className="min-w-0 flex-1 leading-tight">
        <p className="text-[12px] font-medium text-black">{post.author}</p>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-gray-placeholder">
          <span>{post.meta}</span>
          {post.tags && post.tags.length > 0 && (
            <>
              <span className="h-1 w-1 rounded-full bg-[#9AA2AA]" aria-hidden="true" />
              {post.tags.map((tag, index) => (
                <React.Fragment key={tag}>
                  {index > 0 && <span className="h-1 w-1 rounded-full bg-[#9AA2AA]" aria-hidden="true" />}
                  <span>{tag}</span>
                </React.Fragment>
              ))}
            </>
          )}
        </div>
      </div>
      <PostTypeLabel category={post.category} />
    </div>
    <button type="button" onClick={onOpen} className="block w-full text-left">
      <h2 className="text-[16px] font-bold">{post.title}</h2>
      {post.details && (
        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] text-[#666]">
          {post.details.map((detail) => <span key={detail}>{detail}</span>)}
        </p>
      )}
      <p className="mt-1 text-[11px] leading-4.25">{post.body}</p>
      {post.schedule && <p className="mt-4 whitespace-pre-line text-[11px] leading-4.25">{post.schedule}</p>}
      <PostImage
        src={post.imageUrl}
        alt={post.imageAlt ?? ''}
        loading="lazy"
        decoding="async"
        className="mt-2 h-42.5 w-full rounded-lg object-cover"
      />
    </button>
    {post.registration && onRegister && (
      <FeedRegisterBar
        title={post.title}
        info={post.registration}
        registration={registration}
        isLoadingRegistrations={isLoadingRegistrations}
        onRegister={onRegister}
        onOpen={onOpen}
      />
    )}
  </article>
);

export default FeedPost;
