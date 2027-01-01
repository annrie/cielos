<?php
/**
 * 記事一覧（メインクエリの記事）とページ送り。home.php と archive.php から使う
 *
 * @package Cielos
 */
?>

<div class="mt-6">
  <?php while ( have_posts() ) : the_post(); ?>
  <article class="mb-8 last:mb-0 border border-[var(--c-border)] rounded-lg bg-[var(--c-panel)] overflow-hidden">
    <div class="flex flex-col lg:flex-row">
      <!-- サムネイル（モバイル:上、デスクトップ:左） -->
      <div class="w-full lg:w-1/4 flex-shrink-0">
        <?php
        // 画像の本体が消えている記事もあるので、has_post_thumbnail() でなく、出せる画像があるかどうかで分ける
        $cielos_image = get_the_post_thumbnail( null, 'full', array(
          'class'   => 'w-full h-48 lg:h-full object-cover',
          'alt'     => the_title_attribute( 'echo=0' ),
          'title'   => the_title_attribute( 'echo=0' ),
          'sizes'   => '(min-width: 1024px) 25vw, 100vw',
          'loading' => 'lazy',
        ) );
        // アイキャッチが無い記事は技術ロゴと技術名で埋める。空のままだと 258x306px の空白が残るため
        $cielos_eyebrow = $cielos_image ? '' : cielos_cover_eyebrow();
        $cielos_logo    = $cielos_eyebrow ? cielos_tech_logo_class( $cielos_eyebrow ) : '';
        ?>
        <?php if ( $cielos_image ) : ?>
        <a href="<?php the_permalink(); ?>" class="block"><?php echo $cielos_image; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_the_post_thumbnail() がエスケープ済み ?></a>
        <?php elseif ( $cielos_eyebrow ) : ?>
        <a href="<?php the_permalink(); ?>" class="post-cover post-cover--list block h-48 lg:h-full">
          <span class="post-cover__inner">
            <?php if ( $cielos_logo ) : ?>
            <span class="<?php echo esc_attr( $cielos_logo ); ?> post-cover__logo" aria-hidden="true"></span>
            <?php endif; ?>
            <span class="post-cover__eyebrow"><?php echo esc_html( $cielos_eyebrow ); ?></span>
          </span>
        </a>
        <?php endif; ?>
      </div>

      <!-- コンテンツ（モバイル:下、デスクトップ:右） -->
      <div class="flex-1 p-6">
        <?php if ( '' !== get_the_title() ) : ?>
        <h3 class="text-xl font-bold mb-2">
          <a href="<?php the_permalink(); ?>" title="<?php the_title_attribute(); ?>" class="text-[var(--c-fg)] hover:text-[var(--c-primary)]"><?php the_title(); ?></a>
        </h3>
        <?php endif; ?>

        <!-- 作成日・修正日 -->
        <div class="flex flex-col lg:flex-row lg:gap-4 gap-1 text-sm text-[var(--c-muted)] mb-3">
          <div class="flex items-center gap-2">
            <i class="fas fa-calendar-plus" aria-hidden="true"></i>
            <time datetime="<?php echo esc_attr( get_the_date( 'Y-m-d' ) ); ?>"><?php echo esc_html( get_the_date( 'Y.m.d (D)' ) ); ?></time>
          </div>
          <?php // 時刻まで比べると、公開直後でも秒がずれて更新日が出るので、日付で比べる ?>
          <?php if ( get_the_date( 'Y-m-d' ) !== get_the_modified_date( 'Y-m-d' ) ) : ?>
          <div class="flex items-center gap-2">
            <i class="fas fa-calendar-check" aria-hidden="true"></i>
            <time datetime="<?php echo esc_attr( get_the_modified_date( 'Y-m-d' ) ); ?>"><?php echo esc_html( get_the_modified_date( 'Y.m.d (D)' ) ); ?></time>
          </div>
          <?php endif; ?>
        </div>

        <div class="text-[var(--c-fg)] mb-4"><?php echo esc_html( wp_html_excerpt( apply_filters( 'the_excerpt', get_the_excerpt() ), 60, '...' ) ); ?></div>

        <!-- カテゴリ・タグ -->
        <div class="mb-4 space-y-2">
          <?php $cielos_categories = get_the_category(); ?>
          <?php if ( $cielos_categories ) : ?>
          <div class="flex items-center gap-2 flex-wrap">
            <i class="fas fa-folder text-[var(--c-muted)]" aria-hidden="true"></i>
            <?php foreach ( $cielos_categories as $cielos_term ) : ?>
            <a href="<?php echo esc_url( get_category_link( $cielos_term ) ); ?>" class="inline-block px-2 py-1 text-xs bg-[var(--c-bg)] text-[var(--c-fg)] rounded hover:bg-[var(--c-border)]"><?php echo esc_html( $cielos_term->name ); ?></a>
            <?php endforeach; ?>
          </div>
          <?php endif; ?>
          <?php $cielos_tags = get_the_tags(); ?>
          <?php if ( $cielos_tags ) : ?>
          <div class="flex items-center gap-2 flex-wrap">
            <i class="fas fa-tags text-[var(--c-muted)]" aria-hidden="true"></i>
            <?php foreach ( $cielos_tags as $cielos_term ) : ?>
            <a href="<?php echo esc_url( get_tag_link( $cielos_term ) ); ?>" class="inline-block px-2 py-1 text-xs bg-[var(--c-info-light)] text-[var(--c-primary-dark)] rounded hover:bg-[var(--c-primary)] hover:text-[var(--c-fg-inv)]"><?php echo esc_html( $cielos_term->name ); ?></a>
            <?php endforeach; ?>
          </div>
          <?php endif; ?>
        </div>

        <div class="flex justify-end">
          <a href="<?php the_permalink(); ?>" class="inline-flex items-center gap-2 px-4 py-2 bg-sky-700 !text-white rounded hover:bg-sky-800 hover:!text-white transition-colors text-sm font-medium">
            <?php esc_html_e( 'Read more', 'cielos' ); ?>
            <i class="fas fa-arrow-right" aria-hidden="true"></i>
          </a>
        </div>
      </div>
    </div>
  </article>
  <?php endwhile; ?>
</div>
<?php
// サイドバーは $post を見て今のカテゴリーに印を付ける。ループの後は最後の記事になっているので、先頭に戻す
wp_reset_postdata();

cielos_posts_pager();
