<?php declare(strict_types = 1);

/**
 * @var CView $this
 * @var array $data
 */

(new CHtmlPage())
	->setTitle($data['title'])
	->addItem(
		(new CDiv())
			->addClass('zbxwizz-frame-wrap')
			->addItem(
				(new CTag('iframe', true))
					->setId('zbxwizz-frame')
					->addClass('zbxwizz-frame')
					->setAttribute('src', $data['app_url'])
					->setAttribute('title', _('ZbxWizz workbench'))
					->setAttribute('allow', 'clipboard-read; clipboard-write')
			)
	)
	->show();
