import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FieldDiff } from './FieldDiff';
import type { ImageField, TagField, TextField } from '../types';

describe('FieldDiff 边界与反向对照', () => {
  it('图片字段只有一侧有值时提示未上传，只渲染一张图', () => {
    const field: ImageField = {
      key: 'business_license',
      label: '营业执照',
      type: 'image',
      currentImage: { name: '营业执照-变更前', url: '/assets/business-license-before.svg' },
      requestedImage: null
    };
    render(<FieldDiff field={field} />);

    expect(screen.getAllByRole('img')).toHaveLength(1);
    expect(screen.getByText('未上传')).toBeInTheDocument();
    expect(screen.getByText('申请值 · 空')).toBeInTheDocument();
  });

  it('当前值与申请值完全相同时不产生任何高亮标记', () => {
    const text: TextField = {
      key: 'short_name',
      label: '企业简称',
      type: 'text',
      currentText: '星河智造',
      requestedText: '星河智造'
    };
    const textView = render(<FieldDiff field={text} />);
    expect(textView.container.querySelector('.seg--added')).toBeNull();
    expect(textView.container.querySelector('.seg--removed')).toBeNull();

    const tags: TagField = {
      key: 'business_scope',
      label: '经营范围标签',
      type: 'tag',
      currentTags: ['机械加工'],
      requestedTags: ['机械加工']
    };
    const tagView = render(<FieldDiff field={tags} />);
    expect(tagView.container.querySelector('.tag-chip--added')).toBeNull();
    expect(tagView.container.querySelector('.tag-chip--removed')).toBeNull();
  });
});
