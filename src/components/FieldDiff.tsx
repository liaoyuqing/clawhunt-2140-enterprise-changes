import { Tag } from 'tdesign-react';
import { diffChars, diffTags } from '../utils/diff';
import type { ChangeField, ImageAsset, TagField, TextField, ImageField } from '../types';

interface TextDiffProps {
  current: string;
  requested: string;
}

/** 文本字段：按字符高亮差异，删除的字符标红，新增的字符标绿。 */
export function TextDiff({ current, requested }: TextDiffProps) {
  const { before, after } = diffChars(current, requested);
  return (
    <div className="diff-text" data-testid="diff-text">
      <div className="diff-pane diff-pane--current">
        <span className="diff-caption">当前值</span>
        <span className="diff-value" data-testid="diff-current">
          {before.map((segment, index) =>
            segment.type === 'removed' ? (
              <mark key={`b-${index}`} className="seg seg--removed" data-seg="removed">
                {segment.value}
              </mark>
            ) : (
              <span key={`b-${index}`}>{segment.value}</span>
            )
          )}
        </span>
      </div>
      <div className="diff-pane diff-pane--requested">
        <span className="diff-caption">申请值</span>
        <span className="diff-value" data-testid="diff-requested">
          {after.map((segment, index) =>
            segment.type === 'added' ? (
              <mark key={`a-${index}`} className="seg seg--added" data-seg="added">
                {segment.value}
              </mark>
            ) : (
              <span key={`a-${index}`}>{segment.value}</span>
            )
          )}
        </span>
      </div>
    </div>
  );
}

interface TagDiffProps {
  currentTags: string[];
  requestedTags: string[];
}

/** 标签字段：绿色为新增，红色为移除。 */
export function TagDiff({ currentTags, requestedTags }: TagDiffProps) {
  const { added, removed } = diffTags(currentTags, requestedTags);
  const addedSet = new Set(added);
  const removedSet = new Set(removed);
  return (
    <div className="diff-tags" data-testid="diff-tags">
      <div className="diff-pane diff-pane--current">
        <span className="diff-caption">当前值</span>
        <span className="diff-value">
          {currentTags.length === 0 ? <span className="diff-empty">无</span> : null}
          {currentTags.map((tag) => (
            <Tag
              key={`c-${tag}`}
              className={removedSet.has(tag) ? 'tag-chip tag-chip--removed' : 'tag-chip'}
              theme={removedSet.has(tag) ? 'danger' : 'default'}
              variant={removedSet.has(tag) ? 'light' : 'outline'}
              data-role={removedSet.has(tag) ? 'removed' : 'unchanged'}
            >
              {tag}
            </Tag>
          ))}
        </span>
      </div>
      <div className="diff-pane diff-pane--requested">
        <span className="diff-caption">申请值</span>
        <span className="diff-value">
          {requestedTags.length === 0 ? <span className="diff-empty">无</span> : null}
          {requestedTags.map((tag) => (
            <Tag
              key={`r-${tag}`}
              className={addedSet.has(tag) ? 'tag-chip tag-chip--added' : 'tag-chip'}
              theme={addedSet.has(tag) ? 'success' : 'default'}
              variant={addedSet.has(tag) ? 'light' : 'outline'}
              data-role={addedSet.has(tag) ? 'added' : 'unchanged'}
            >
              {tag}
            </Tag>
          ))}
        </span>
      </div>
    </div>
  );
}

interface ImageDiffProps {
  label: string;
  currentImage: ImageAsset | null;
  requestedImage: ImageAsset | null;
}

/** 图片字段：左右并排展示新旧两版。 */
export function ImageDiff({ label, currentImage, requestedImage }: ImageDiffProps) {
  return (
    <div className="diff-image" data-testid="diff-image">
      <figure className="diff-image__pane">
        {currentImage ? (
          <img className="diff-image__img" src={currentImage.url} alt={`${label} 当前值`} />
        ) : (
          <span className="diff-empty">未上传</span>
        )}
        <figcaption>当前值 · {currentImage ? currentImage.name : '空'}</figcaption>
      </figure>
      <figure className="diff-image__pane">
        {requestedImage ? (
          <img className="diff-image__img" src={requestedImage.url} alt={`${label} 申请值`} />
        ) : (
          <span className="diff-empty">未上传</span>
        )}
        <figcaption>申请值 · {requestedImage ? requestedImage.name : '空'}</figcaption>
      </figure>
    </div>
  );
}

export function FieldDiff({ field }: { field: ChangeField }) {
  if (field.type === 'text') {
    const textField = field as TextField;
    return <TextDiff current={textField.currentText} requested={textField.requestedText} />;
  }
  if (field.type === 'tag') {
    const tagField = field as TagField;
    return <TagDiff currentTags={tagField.currentTags} requestedTags={tagField.requestedTags} />;
  }
  const imageField = field as ImageField;
  return (
    <ImageDiff
      label={imageField.label}
      currentImage={imageField.currentImage}
      requestedImage={imageField.requestedImage}
    />
  );
}
